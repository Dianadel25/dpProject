import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { fmt12 as fmt12Util } from "../utils";

// ── constants ─────────────────────────────────────────────────────────────────
// Rows represent display-timezone hours 0-23 (always in order, always 12 AM → 11 PM)
const DISPLAY_HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS   = ["January","February","March","April","May","June",
                  "July","August","September","October","November","December"];

const BROWSER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

const ALL_TZ = (() => {
  try { return Intl.supportedValuesOf("timeZone"); }
  catch {
    return [
      "Pacific/Honolulu","America/Anchorage","America/Los_Angeles","America/Denver",
      "America/Chicago","America/New_York","America/Sao_Paulo","Atlantic/Azores",
      "UTC","Europe/London","Europe/Paris","Europe/Berlin","Europe/Helsinki",
      "Europe/Moscow","Asia/Dubai","Asia/Karachi","Asia/Kolkata","Asia/Dhaka",
      "Asia/Bangkok","Asia/Shanghai","Asia/Tokyo","Australia/Sydney","Pacific/Auckland",
    ];
  }
})();

// ── tz utilities ──────────────────────────────────────────────────────────────
function getUTCOffsetMinutes(tz) {
  try {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year:"numeric", month:"2-digit", day:"2-digit",
      hour:"2-digit", minute:"2-digit", second:"2-digit", hour12:false,
    });
    const parts = fmt.formatToParts(now);
    const g = (t) => parts.find((p) => p.type === t)?.value ?? "00";
    const asUTC = new Date(
      `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}:${g("second")}Z`
    );
    return Math.round((asUTC - now) / 60000);
  } catch { return 0; }
}

// Pre-compute offset labels once at module load — tzOffsetLabel used to call
// getUTCOffsetMinutes on every render of the <select> (400+ Intl calls each time).
const TZ_OFFSET_LABEL = (() => {
  const map = new Map();
  ALL_TZ.forEach((tz) => {
    const mins = getUTCOffsetMinutes(tz);
    const sign = mins >= 0 ? "+" : "-";
    const abs  = Math.abs(mins);
    const h    = Math.floor(abs / 60);
    const m    = abs % 60;
    map.set(tz, `UTC${sign}${h}${m ? ":" + String(m).padStart(2, "0") : ""}`);
  });
  return map;
})();

function tzOffsetLabel(tz) {
  return TZ_OFFSET_LABEL.get(tz) ?? "UTC+0";
}

// ── slot conversion ───────────────────────────────────────────────────────────
// Display hour → stored hour/date (tutor's timezone).
// hourOffset = viewerTzOffset - tutorTzOffset (whole hours).
function toStoredSlot(displayDate, displayHour, hourOffset) {
  const raw   = displayHour - hourOffset;
  const storedH = ((raw % 24) + 24) % 24;
  const dayAdj  = raw < 0 ? -1 : raw >= 24 ? 1 : 0;
  const d = new Date(displayDate);
  d.setDate(d.getDate() + dayAdj);
  return {
    storedH,
    storedDk:     dateKey(d),
    storedDayKey: DAY_KEYS[d.getDay()],
    storedDate:   d,
  };
}

// ── tiny helpers ──────────────────────────────────────────────────────────────
const dateKey = (d) => new Date(d).toISOString().split("T")[0];
const fmt12 = fmt12Util;

function getWeekDates(offset = 0) {
  const today  = new Date();
  const dow    = localDate(today).getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1) + offset * 7);
  monday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function localDate(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// ── Legend pill ───────────────────────────────────────────────────────────────
function Pill({ color, border, label }) {
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:6, fontSize:12, color:"var(--muted)" }}>
      <span style={{ width:12, height:12, borderRadius:3, background:color,
                     border:`1px solid ${border || color}`, flexShrink:0 }} />
      {label}
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function CalendarScheduler({
  mode               = "student",
  weeklyAvailability = {},
  bookings           = [],
  hourlyRate         = 0,
  tutorTimezone      = BROWSER_TZ,
  onBook,
  onUpdateAvailability,
}) {
  const [weekOffset,  setWeekOffset]  = useState(0);
  const [avail,       setAvail]       = useState(weeklyAvailability);
  const [selected,    setSelected]    = useState([]);   // { dk: storedDk, hour: storedH }
  const [hovSlot,     setHovSlot]     = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savedFlash,  setSavedFlash]  = useState(false);
  const [displayTz,   setDisplayTz]   = useState(BROWSER_TZ);
  const bodyRef      = useRef(null);
  const flashTimerRef = useRef(null);

  // Derived: always the storedDk of the first selected slot (or null).
  const selDayKey = selected[0]?.dk ?? null;

  useEffect(() => { setAvail(weeklyAvailability); }, [weeklyAvailability]);
  useEffect(() => () => clearTimeout(flashTimerRef.current), []);

  // Auto-scroll to 8 AM on mount so business hours are visible from the start
  useEffect(() => {
    if (!bodyRef.current) return;
    bodyRef.current.scrollTop = 8 * 54;
  }, []);

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);

  // How many whole hours the display timezone is ahead of the stored (tutor) timezone
  const hourOffset = useMemo(() => {
    const viewMin = getUTCOffsetMinutes(displayTz);
    const baseMin = getUTCOffsetMinutes(tutorTimezone);
    return Math.round((viewMin - baseMin) / 60);
  }, [displayTz, tutorTimezone]);

  const bookingMap = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      const raw  = b.date;
      const dk   = raw
        ? (typeof raw === "string" ? raw : new Date(raw).toISOString().split("T")[0])
        : "";
      const start = b.startHour ?? parseInt((b.time || "00:00").split(":")[0], 10);
      const dur   = b.duration || 1;
      for (let i = 0; i < dur; i++) map[`${dk}|${start + i}`] = b;
    });
    return map;
  }, [bookings]);

  // ── helpers that convert display → stored before checking ─────────────────
  // Accept a pre-computed stored slot so the render loop can call toStoredSlot
  // once per cell instead of once per predicate (was 4–6 calls per cell).
  const isAvailStored = ({ storedH, storedDayKey }) =>
    (avail[storedDayKey] || []).includes(storedH);

  const getBookingStored = ({ storedH, storedDk }) =>
    bookingMap[`${storedDk}|${storedH}`] ?? null;

  const isSelStored = ({ storedH, storedDk }) => {
    if (mode !== "student") return false;
    return selected.some((s) => s.dk === storedDk && s.hour === storedH);
  };

  const isSelStartStored = ({ storedH, storedDk }) => {
    if (!selected.some((s) => s.dk === storedDk && s.hour === storedH)) return false;
    return selected.map((s) => s.hour).sort((a, b) => a - b)[0] === storedH;
  };

  const isPastStored = ({ storedH, storedDate }) => {
    const slot = new Date(storedDate);
    slot.setHours(storedH, 0, 0, 0);
    return slot < new Date();
  };

  // Convenience wrappers kept for handleSlotClick (called on user interaction,
  // not during render, so the extra toStoredSlot call there is not a hot path).
  const isPast = (displayDate, dh) =>
    isPastStored(toStoredSlot(displayDate, dh, hourOffset));

  // ── tutor click: toggle stored slot ───────────────────────────────────────
  const handleTutorClick = useCallback((displayDate, displayHour) => {
    const { storedH, storedDk, storedDayKey } = toStoredSlot(displayDate, displayHour, hourOffset);
    if (bookingMap[`${storedDk}|${storedH}`]) return;
    setAvail((prev) => {
      const cur  = prev[storedDayKey] || [];
      const next = cur.includes(storedH)
        ? cur.filter((h) => h !== storedH)
        : [...cur, storedH].sort((a, b) => a - b);
      const updated = { ...prev, [storedDayKey]: next };
      onUpdateAvailability?.(updated);
      return updated;
    });
    clearTimeout(flashTimerRef.current);
    setSavedFlash(true);
    flashTimerRef.current = setTimeout(() => setSavedFlash(false), 1800);
  }, [bookingMap, hourOffset, onUpdateAvailability]);

  // ── student click: select stored slot ─────────────────────────────────────
  const handleStudentClick = useCallback((displayDate, displayHour) => {
    const { storedH, storedDk, storedDayKey } = toStoredSlot(displayDate, displayHour, hourOffset);
    if (!(avail[storedDayKey] || []).includes(storedH)) return;
    if (bookingMap[`${storedDk}|${storedH}`]) return;

    const dk   = storedDk;
    const hour = storedH;
    const alreadySel = selected.some((s) => s.dk === dk && s.hour === hour);

    if (alreadySel) {
      const sorted = selected.filter((s) => s.dk === dk).map((s) => s.hour).sort((a, b) => a - b);
      const keep   = sorted.slice(0, sorted.indexOf(hour));
      if (!keep.length) { setSelected([]); }
      else              { setSelected(keep.map((h) => ({ dk, hour: h }))); }
      return;
    }
    if (selDayKey && selDayKey !== dk) { setSelected([{ dk, hour }]); return; }
    if (!selected.length)              { setSelected([{ dk, hour }]); return; }

    const hours = selected.map((s) => s.hour).sort((a, b) => a - b);
    const lo = hours[0], hi = hours[hours.length - 1];
    if      (hour === hi + 1 && (avail[storedDayKey] || []).includes(hour))
      setSelected((p) => [...p, { dk, hour }]);
    else if (hour === lo - 1 && (avail[storedDayKey] || []).includes(hour))
      setSelected((p) => [{ dk, hour }, ...p]);
    else
      { setSelected([{ dk, hour }]); }
  }, [avail, bookingMap, selected, selDayKey, hourOffset]);

  const handleSlotClick = (displayDate, displayHour) => {
    if (isPast(displayDate, displayHour)) return;
    if (mode === "tutor") handleTutorClick(displayDate, displayHour);
    else                  handleStudentClick(displayDate, displayHour);
  };

  const totalHours = selected.length;
  const totalCost  = totalHours * hourlyRate;
  const selHours   = selected.map((s) => s.hour).sort((a, b) => a - b);

  // For display: convert stored hours → display hours for the summary label
  const selSummary = useMemo(() => {
    if (!selected.length) return "";
    const d = new Date(selected[0].dk);
    const dispFirst = ((selHours[0] + hourOffset) % 24 + 24) % 24;
    const dispLast  = ((selHours[selHours.length - 1] + hourOffset) % 24 + 24) % 24;
    return `${DAY_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} · ${fmt12(dispFirst)} – ${fmt12(dispLast + 1)}`;
  }, [selected, selHours, hourOffset]);

  const ws = weekDates[0], we = weekDates[6];
  const weekLabel = ws.getMonth() === we.getMonth()
    ? `${MONTHS[ws.getMonth()]} ${ws.getFullYear()}`
    : `${MONTHS[ws.getMonth()].slice(0, 3)} – ${MONTHS[we.getMonth()].slice(0, 3)} ${we.getFullYear()}`;

  const todayKey = dateKey(new Date());
  const nowDate  = new Date();
  const nowDk    = dateKey(nowDate);
  // "now" indicator: which stored hour is current, mapped to a display hour for positioning
  const nowStoredH = nowDate.getHours();
  const nowDispH   = ((nowStoredH + hourOffset) % 24 + 24) % 24;
  const nowFrac    = nowDate.getMinutes() / 60;

  return (
    <div style={{ fontFamily:"'Outfit',sans-serif", color:"var(--txt)", userSelect:"none" }}>

      {/* ── Toolbar ─────────────────────────────────────────────────────────── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                    marginBottom:16, flexWrap:"wrap", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <NavBtn onClick={() => setWeekOffset(0)} disabled={weekOffset === 0}>Today</NavBtn>
          <NavBtn onClick={() => setWeekOffset((w) => w - 1)}>‹</NavBtn>
          <NavBtn onClick={() => setWeekOffset((w) => w + 1)}>›</NavBtn>
          <span style={{ fontSize:20, fontWeight:700,
                         fontFamily:"'Cormorant Garamond',serif", marginLeft:6 }}>
            {weekLabel}
          </span>
        </div>

        <div style={{ display:"flex", gap:14, alignItems:"center", flexWrap:"wrap" }}>
          {/* Timezone picker */}
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ fontSize:11, color:"var(--muted)", fontWeight:600,
                           textTransform:"uppercase", letterSpacing:.6, whiteSpace:"nowrap" }}>
              🌐 Timezone
            </span>
            <select
              value={displayTz}
              onChange={(e) => setDisplayTz(e.target.value)}
              style={{
                background:"var(--s2)", border:"1px solid var(--bd)", color:"var(--txt)",
                borderRadius:7, padding:"5px 8px", fontSize:12,
                fontFamily:"'Outfit',sans-serif", cursor:"pointer", maxWidth:220,
              }}
            >
              {ALL_TZ.map((tz) => (
                <option key={tz} value={tz}>
                  ({tzOffsetLabel(tz)}) {tz.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          {mode === "tutor" && savedFlash && (
            <span style={{ fontSize:12, color:"var(--grn)", animation:"fin .2s ease" }}>✓ Saved</span>
          )}
          {mode === "tutor" && (
            <>
              <Pill color="rgba(76,175,125,.25)"  border="rgba(76,175,125,.5)"  label="Available" />
              <Pill color="rgba(160,90,30,.3)"    border="rgba(212,140,60,.5)"  label="Booked" />
              <Pill color="var(--s3)"             border="var(--bd2)"           label="Closed (click to open)" />
            </>
          )}
          {mode === "student" && (
            <>
              <Pill color="rgba(76,175,125,.18)"  border="rgba(76,175,125,.4)"  label="Available" />
              <Pill color="rgba(212,168,75,.3)"   border="var(--gold)"          label="Selected" />
              <Pill color="rgba(160,90,30,.3)"    border="rgba(212,140,60,.5)"  label="Booked" />
            </>
          )}
        </div>
      </div>

      {/* ── Grid ────────────────────────────────────────────────────────────── */}
      <div style={{ borderRadius:12, border:"1px solid var(--bd)", overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <div style={{ minWidth:680 }}>

            <div style={{
              display:"grid", gridTemplateColumns:"52px repeat(7, 1fr)",
              position:"sticky", top:0, zIndex:3,
              borderBottom:"1px solid var(--bd)",
            }}>
              <div style={headerCell({ corner:true })} />
              {weekDates.map((date, i) => {
                const isToday = dateKey(date) === todayKey;
                return (
                  <div key={i} style={headerCell({})}>
                    <span style={{ fontSize:10, fontWeight:700, letterSpacing:.8,
                                   textTransform:"uppercase", color:"var(--muted)" }}>
                      {DAY_KEYS[date.getDay()]}
                    </span>
                    <span style={{
                      display:"flex", alignItems:"center", justifyContent:"center",
                      width:32, height:32, borderRadius:"50%", marginTop:3,
                      background: isToday ? "var(--gold)" : "transparent",
                      color:      isToday ? "#0B0E17"     : "var(--txt)",
                      fontFamily:"'Cormorant Garamond',serif",
                      fontSize:22, fontWeight:700, lineHeight:1,
                    }}>
                      {date.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div ref={bodyRef} style={{ maxHeight:480, overflowY:"auto" }}>
              <div style={{ display:"grid", gridTemplateColumns:"52px repeat(7, 1fr)" }}>
                {DISPLAY_HOURS.map((dh) => ([
                  <div key={`lbl-${dh}`} style={{
                    background:"var(--s1)", borderTop:"1px solid var(--bd)",
                    padding:"0 6px", display:"flex", alignItems:"flex-start",
                    justifyContent:"flex-end", paddingTop:6, minHeight:54,
                  }}>
                    <span style={{ fontSize:10, color:"var(--muted)", whiteSpace:"nowrap" }}>
                      {fmt12(dh)}
                    </span>
                  </div>,

                  ...weekDates.map((date, di) => {
                    // Single toStoredSlot call per cell — results shared across all predicates.
                    const stored   = toStoredSlot(date, dh, hourOffset);
                    const { storedH, storedDk } = stored;
                    const booking  = getBookingStored(stored);
                    const booked   = !!booking;
                    const avl      = isAvailStored(stored);
                    const sel      = isSelStored(stored);
                    const past     = isPastStored(stored);
                    const hovering = hovSlot === `${dateKey(date)}|${dh}`;
                    const bookingStartH = booking
                      ? (booking.startHour ?? parseInt((booking.time || "00:00").split(":")[0], 10))
                      : 0;
                    const isStart  = booked && bookingStartH === storedH;
                    const isSelS   = isSelStartStored(stored);
                    // current-time line: display hour matches now's display hour, and today's column
                    const isNow    = dateKey(date) === nowDk && dh === nowDispH;

                    let bg, border, cursor, opacity = 1;
                    if (past) {
                      bg = "var(--s1)"; border = "var(--bd)"; cursor = "default"; opacity = 0.35;
                    } else if (sel) {
                      bg     = hovering ? "rgba(212,168,75,.32)" : "rgba(212,168,75,.22)";
                      border = "var(--gold)"; cursor = "pointer";
                    } else if (booked) {
                      bg = "rgba(160,90,30,.22)"; border = "rgba(212,140,60,.4)"; cursor = "default";
                    } else if (avl) {
                      bg     = hovering ? "rgba(76,175,125,.26)" : "rgba(76,175,125,.12)";
                      border = hovering ? "rgba(76,175,125,.6)"  : "rgba(76,175,125,.3)";
                      cursor = "pointer";
                    } else {
                      bg     = hovering && mode === "tutor" ? "rgba(107,127,212,.12)" : "var(--s1)";
                      border = "var(--bd)"; cursor = mode === "tutor" ? "pointer" : "default";
                      opacity = 0.5;
                    }

                    return (
                      <div
                        key={`${di}-${dh}`}
                        onClick={() => handleSlotClick(date, dh)}
                        onMouseEnter={() => setHovSlot(`${dateKey(date)}|${dh}`)}
                        onMouseLeave={() => setHovSlot(null)}
                        style={{
                          background: bg, borderTop:`1px solid ${border}`,
                          borderLeft:"1px solid var(--bd)",
                          cursor, opacity, position:"relative", minHeight:54,
                          transition:"background .1s, opacity .1s",
                        }}
                      >
                        {isNow && (
                          <div style={{
                            position:"absolute", left:0, right:0,
                            top:`${nowFrac * 100}%`, height:2,
                            background:"var(--acc)", zIndex:4, pointerEvents:"none",
                          }} />
                        )}

                        {sel && isSelS && (
                          <div style={{
                            position:"absolute", inset:2, borderRadius:4,
                            border:"1px solid var(--gold)", background:"rgba(212,168,75,.08)",
                            display:"flex", alignItems:"center", justifyContent:"center",
                            pointerEvents:"none",
                          }}>
                            <span style={{ fontSize:11, fontWeight:700, color:"var(--gold)" }}>
                              ${hourlyRate}/hr
                            </span>
                          </div>
                        )}

                        {booked && isStart && (
                          <div style={{
                            position:"absolute", top:2, left:2, right:2,
                            height: booking.duration > 1
                              ? `${booking.duration * 54 - 4}px`
                              : "calc(100% - 4px)",
                            zIndex:2, borderRadius:5,
                            background:"rgba(160,90,30,.5)",
                            border:"1px solid rgba(212,140,60,.6)",
                            padding:"5px 7px", overflow:"hidden", pointerEvents:"none",
                          }}>
                            <div style={{ fontSize:11, fontWeight:700, color:"#F0B878",
                                          whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                              {mode === "tutor" ? (booking.studentName || "Booked") : "Reserved"}
                            </div>
                            {booking.duration > 1 && (() => {
                              const startDisp = ((bookingStartH + hourOffset) % 24 + 24) % 24;
                              return (
                                <div style={{ fontSize:10, color:"rgba(240,184,120,.65)", marginTop:2 }}>
                                  {fmt12(startDisp)} – {fmt12(startDisp + booking.duration)}
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        {mode === "tutor" && avl && !booked && !past && (
                          <div style={{ position:"absolute", top:4, right:6,
                                        fontSize:9, color:"rgba(76,175,125,.55)", fontWeight:700 }}>
                            ✓
                          </div>
                        )}
                        {mode === "tutor" && !avl && !booked && !past && hovering && (
                          <div style={{ position:"absolute", inset:0, display:"flex",
                                        alignItems:"center", justifyContent:"center",
                                        fontSize:16, color:"rgba(107,127,212,.6)", pointerEvents:"none" }}>
                            +
                          </div>
                        )}
                      </div>
                    );
                  }),
                ]))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Student booking panel ────────────────────────────────────────────── */}
      {mode === "student" && totalHours > 0 && (
        <div style={{
          marginTop:18, background:"var(--s2)", border:"1px solid var(--gold)",
          borderRadius:12, padding:"18px 24px",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          flexWrap:"wrap", gap:16, animation:"fup .3s ease",
        }}>
          <div>
            <div style={{ fontSize:12, color:"var(--muted)", marginBottom:5,
                          textTransform:"uppercase", letterSpacing:.6, fontWeight:600 }}>
              Your selection
            </div>
            <div style={{ fontWeight:600, fontSize:16 }}>{selSummary}</div>
            <div style={{ fontSize:13, color:"var(--muted)", marginTop:4 }}>
              {totalHours} hour{totalHours > 1 ? "s" : ""} × ${hourlyRate}/hr
              &nbsp;·&nbsp;
              <span style={{ fontSize:12 }}>Click adjacent slots to add more hours</span>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:11, color:"var(--muted)", textTransform:"uppercase", letterSpacing:.6 }}>Total</div>
              <div style={{ fontSize:34, fontWeight:700,
                            fontFamily:"'Cormorant Garamond',serif", color:"var(--gold)", lineHeight:1.1 }}>
                ${totalCost}
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <button className="btn-g" style={{ padding:"11px 26px", fontSize:15 }}
                onClick={() => setShowConfirm(true)}>
                Book Now
              </button>
              <button
                onClick={() => setSelected([])}
                style={{ background:"none", border:"1px solid var(--bd)", color:"var(--muted)",
                         padding:"8px 14px", borderRadius:8, fontSize:13, cursor:"pointer",
                         fontFamily:"inherit", textAlign:"center" }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === "tutor" && (
        <div style={{ marginTop:14, fontSize:12, color:"var(--muted)", textAlign:"center" }}>
          Click any slot to toggle it open/closed. Your weekly template repeats every week automatically.
          Booked slots cannot be removed.
        </div>
      )}

      {showConfirm && (
        <ConfirmModal
          selHours={selHours}
          selDayKey={selected[0]?.dk}
          totalHours={totalHours}
          totalCost={totalCost}
          hourlyRate={hourlyRate}
          hourOffset={hourOffset}
          displayTz={displayTz}
          onConfirm={() => {
            onBook?.(selected[0].dk, selHours[0], totalHours, totalCost);
            setSelected([]);
            setShowConfirm(false);
          }}
          onClose={() => setShowConfirm(false)}
        />
      )}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function NavBtn({ children, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background:"var(--s2)", border:"1px solid var(--bd)", color:"var(--txt)",
      borderRadius:8, cursor:disabled ? "default" : "pointer",
      fontFamily:"'Outfit',sans-serif", fontSize:14,
      padding:"7px 14px", opacity:disabled ? 0.4 : 1,
      transition:"background .15s",
    }}>
      {children}
    </button>
  );
}

function headerCell({ corner }) {
  return {
    background:"var(--s2)",
    borderLeft: corner ? "none" : "1px solid var(--bd)",
    padding:"10px 4px", textAlign:"center",
    display:"flex", flexDirection:"column",
    alignItems:"center", justifyContent:"center",
  };
}

function ConfirmModal({ selHours, selDayKey, totalHours, totalCost, hourlyRate,
                        hourOffset, displayTz, onConfirm, onClose }) {
  const d          = new Date(selDayKey);
  const dispFirst  = ((selHours[0] + hourOffset) % 24 + 24) % 24;
  const dispLast   = ((selHours[selHours.length - 1] + hourOffset) % 24 + 24) % 24;

  const rows = [
    ["📅", "Date",     `${DAY_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`],
    ["🕐", "Time",     `${fmt12(dispFirst)} – ${fmt12(dispLast + 1)}`],
    ["🌐", "Timezone", displayTz.replace(/_/g, " ")],
    ["⏱", "Duration", `${totalHours} hour${totalHours > 1 ? "s" : ""}`],
    ["💵", "Rate",     `$${hourlyRate}/hr`],
    ["💰", "Total",    `$${totalCost}`],
  ];

  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,.8)",
      display:"flex", alignItems:"center", justifyContent:"center",
      zIndex:1000, padding:20,
    }}>
      <div style={{
        background:"var(--s1)", border:"1px solid var(--bd)", borderRadius:16,
        padding:40, maxWidth:460, width:"100%",
        animation:"fup .3s ease", boxShadow:"0 24px 80px rgba(0,0,0,.6)",
      }}>
        <h3 style={{ fontFamily:"'Cormorant Garamond',serif",
                     fontSize:34, fontWeight:700, marginBottom:8 }}>
          Confirm Booking
        </h3>
        <p style={{ color:"var(--muted)", fontSize:15, marginBottom:28, lineHeight:1.6 }}>
          Review your session details before confirming.
        </p>

        <div style={{ background:"var(--s2)", borderRadius:12, padding:20, marginBottom:22 }}>
          {rows.map(([icon, label, val]) => (
            <div key={label} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"10px 0", borderBottom:"1px solid var(--bd)",
            }}>
              <span style={{ color:"var(--muted)", fontSize:14 }}>{icon} {label}</span>
              <span style={{ fontWeight:600, fontSize:14 }}>{val}</span>
            </div>
          ))}
        </div>

        <div style={{
          background:"rgba(76,175,125,.08)", border:"1px solid rgba(76,175,125,.25)",
          borderRadius:10, padding:"12px 16px", fontSize:13,
          color:"var(--grn)", marginBottom:24, lineHeight:1.6,
        }}>
          ✓ The tutor's calendar will update instantly and both parties will receive a confirmation.
        </div>

        <div style={{ display:"flex", gap:12 }}>
          <button onClick={onClose} style={{
            flex:1, background:"transparent", border:"1px solid var(--bd)",
            color:"var(--txt)", padding:"13px", borderRadius:9,
            fontSize:15, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} style={{
            flex:2, background:"linear-gradient(135deg,#D4A84B,#B8922F)",
            color:"#0B0E17", padding:"13px 26px", borderRadius:9,
            fontWeight:700, fontSize:15, border:"none",
            cursor:"pointer", fontFamily:"'Outfit',sans-serif", transition:"all .2s",
          }}>
            Confirm &amp; Pay ${totalCost}
          </button>
        </div>
      </div>
    </div>
  );
}
