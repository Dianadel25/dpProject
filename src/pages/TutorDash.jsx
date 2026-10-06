// src/pages/TutorDash.jsx
import { useState, useMemo } from 'react';
import { calcRating, fmt12, isValidUrl, detectLinkPlatform,
         availabilityMapFromPatterns, toSchedulerBookings } from '../utils';
import { SUBJECTS, EXPERTISE } from '../data/seedData';
import { Stars } from '../components/Stars';
import CalendarScheduler from '../components/CalendarScheduler';

function patternsFromAvailabilityMap(map) {
  const patterns = [];
  Object.entries(map).forEach(([day, hours]) => {
    const sorted = [...new Set(hours)].sort((a, b) => a - b);
    if (!sorted.length) return;
    let blockStart = sorted[0], prev = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === prev + 1) { prev = sorted[i]; continue; }
      patterns.push({ dayOfWeek:day, startTime:`${String(blockStart).padStart(2,"0")}:00`, endTime:`${String(prev+1).padStart(2,"0")}:00`, duration:60 });
      blockStart = sorted[i]; prev = sorted[i];
    }
    patterns.push({ dayOfWeek:day, startTime:`${String(blockStart).padStart(2,"0")}:00`, endTime:`${String(prev+1).padStart(2,"0")}:00`, duration:60 });
  });
  return patterns;
}

const MONTHS_S = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const formatDate = (raw) => {
  if (!raw) return "—";
  const d = new Date(raw);
  if (isNaN(d)) return String(raw).split("T")[0];
  return `${d.getDate()} ${MONTHS_S[d.getMonth()]} ${d.getFullYear()}`;
};

// ── Settings form ─────────────────────────────────────────────────────────────
function SettingsTab({ tutor, onSave }) {
  const [form, setForm] = useState({
    subjects:    tutor.subjects    || [],
    expertise:   tutor.expertise   || "",
    experience:  String(tutor.experience  || ""),
    hourlyRate:  String(tutor.hourlyRate  || ""),
    bio:         tutor.bio         || "",
    phone:       tutor.phone       || "",
    meetingLink: tutor.meetingLink || "",
  });
  const [errors,  setErrors]  = useState({});
  const [saved,   setSaved]   = useState(false);
  const [saving,  setSaving]  = useState(false);

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: "" }));
    setSaved(false);
  };

  const toggleSubj = (s) =>
    set("subjects", form.subjects.includes(s)
      ? form.subjects.filter(x => x !== s)
      : [...form.subjects, s]);

  const validate = () => {
    const e = {};
    if (!form.subjects.length)                               e.subjects    = "Select at least one subject";
    if (!form.expertise)                                     e.expertise   = "Required";
    if (!form.experience || Number(form.experience) < 0)    e.experience  = "Enter valid years";
    if (!form.hourlyRate  || Number(form.hourlyRate) <= 0)  e.hourlyRate  = "Enter valid rate";
    if (!form.meetingLink.trim())                            e.meetingLink = "Meeting link is required";
    else if (!isValidUrl(form.meetingLink))                  e.meetingLink = "Enter a valid URL (https://...)";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await onSave({
      subjects:    form.subjects,
      expertise:   form.expertise,
      experience:  Number(form.experience),
      hourlyRate:  Number(form.hourlyRate),
      bio:         form.bio.trim(),
      phone:       form.phone.trim(),
      meetingLink: form.meetingLink.trim(),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const platform = detectLinkPlatform(form.meetingLink);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:28 }}>

      {/* ── Meeting link (prominent, top) ─────────────────────────────────── */}
      <div className="card" style={{ padding:28, borderColor: !form.meetingLink ? "rgba(224,82,82,.4)" : "var(--bd)" }}>
        <div style={{ display:"flex", justifyContent:"space-between",
                      alignItems:"flex-start", marginBottom:18, flexWrap:"wrap", gap:12 }}>
          <div>
            <h3 className="sf" style={{ fontSize:24, fontWeight:700, marginBottom:4 }}>
              🔗 Lesson Meeting Link
            </h3>
            <p style={{ fontSize:13, color:"var(--muted)" }}>
              Students receive this link automatically in their booking confirmation.
            </p>
          </div>
          {platform && isValidUrl(form.meetingLink) && (
            <span style={{ fontSize:12, padding:"5px 14px", borderRadius:20, fontWeight:600,
                           background:"var(--acc-d)", color:"var(--acc)",
                           border:"1px solid rgba(107,127,212,.3)" }}>
              {platform.name} detected ✓
            </span>
          )}
        </div>

        <input
          className="inp"
          type="url"
          placeholder="https://meet.google.com/xxx-xxxx-xxx"
          value={form.meetingLink}
          onChange={e => set("meetingLink", e.target.value)}
          style={{ borderColor: errors.meetingLink ? "var(--red)" : undefined }}
        />
        {errors.meetingLink && (
          <p style={{ fontSize:11, color:"var(--red)", marginTop:6 }}>⚠ {errors.meetingLink}</p>
        )}

        {form.meetingLink && isValidUrl(form.meetingLink) && (
          <a href={form.meetingLink} target="_blank" rel="noreferrer"
            style={{ display:"inline-flex", alignItems:"center", gap:6, marginTop:10,
                     fontSize:13, color:"var(--acc)", textDecoration:"none",
                     fontWeight:500 }}>
            ↗ Test your link
          </a>
        )}
      </div>

      {/* ── Subjects ──────────────────────────────────────────────────────── */}
      <div className="card" style={{ padding:28 }}>
        <h3 className="sf" style={{ fontSize:24, fontWeight:700, marginBottom:14 }}>
          📚 Subjects
        </h3>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
          {SUBJECTS.map(s => (
            <button key={s} type="button" onClick={() => toggleSubj(s)} style={{
              padding:"7px 16px", borderRadius:20, fontSize:13, fontWeight:500,
              cursor:"pointer", transition:"all .15s", border:"none", fontFamily:"inherit",
              background: form.subjects.includes(s) ? "var(--gold)"  : "var(--s2)",
              color:      form.subjects.includes(s) ? "#0B0E17"      : "var(--muted)",
              outline:    form.subjects.includes(s)
                ? "2px solid var(--gold)" : "1px solid var(--bd)",
            }}>{s}</button>
          ))}
        </div>
        {errors.subjects && (
          <p style={{ fontSize:11, color:"var(--red)", marginTop:8 }}>⚠ {errors.subjects}</p>
        )}
      </div>

      {/* ── Pricing & Expertise ───────────────────────────────────────────── */}
      <div className="card" style={{ padding:28 }}>
        <h3 className="sf" style={{ fontSize:24, fontWeight:700, marginBottom:20 }}>
          💰 Pricing &amp; Expertise
        </h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:20 }}>
          {/* Rate */}
          <div>
            <label style={lbl}>Hourly Rate (USD)</label>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute", left:14, top:"50%",
                             transform:"translateY(-50%)", color:"var(--gold)",
                             fontWeight:700, fontSize:16 }}>$</span>
              <input className="inp" type="number" min="1" placeholder="75"
                value={form.hourlyRate}
                onChange={e => set("hourlyRate", e.target.value)}
                style={{ paddingLeft:28,
                         borderColor: errors.hourlyRate ? "var(--red)" : undefined }} />
            </div>
            {errors.hourlyRate && <p style={err}>{errors.hourlyRate}</p>}
          </div>

          {/* Expertise */}
          <div>
            <label style={lbl}>Expertise Level</label>
            <select className="inp" value={form.expertise}
              onChange={e => set("expertise", e.target.value)}
              style={{ borderColor: errors.expertise ? "var(--red)" : undefined }}>
              <option value="">Select…</option>
              {EXPERTISE.map(x => <option key={x}>{x}</option>)}
            </select>
            {errors.expertise && <p style={err}>{errors.expertise}</p>}
          </div>

          {/* Experience */}
          <div>
            <label style={lbl}>Experience (years)</label>
            <input className="inp" type="number" min="0" placeholder="5"
              value={form.experience}
              onChange={e => set("experience", e.target.value)}
              style={{ borderColor: errors.experience ? "var(--red)" : undefined }} />
            {errors.experience && <p style={err}>{errors.experience}</p>}
          </div>
        </div>
      </div>

      {/* ── Bio & Contact ─────────────────────────────────────────────────── */}
      <div className="card" style={{ padding:28 }}>
        <h3 className="sf" style={{ fontSize:24, fontWeight:700, marginBottom:20 }}>
          👤 Bio &amp; Contact
        </h3>
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <div>
            <label style={lbl}>Bio</label>
            <textarea className="inp" rows={4}
              placeholder="Tell students about your background and teaching approach…"
              value={form.bio} onChange={e => set("bio", e.target.value)} />
          </div>
          <div>
            <label style={lbl}>Phone (optional)</label>
            <input className="inp" placeholder="+1 555 000 0000"
              value={form.phone} onChange={e => set("phone", e.target.value)} />
          </div>
        </div>
      </div>

      {/* ── Save button ───────────────────────────────────────────────────── */}
      <div style={{ display:"flex", justifyContent:"flex-end", gap:14, alignItems:"center" }}>
        {saved && (
          <span style={{ fontSize:13, color:"var(--grn)",
                         animation:"fin .2s ease", fontWeight:500 }}>
            ✓ Changes saved successfully
          </span>
        )}
        <button className="btn-g"
          disabled={saving}
          onClick={handleSave}
          style={{ padding:"12px 36px", fontSize:15,
                   opacity: saving ? 0.7 : 1, minWidth:160 }}>
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ── label / error style shortcuts ────────────────────────────────────────────
const lbl = { display:"block", fontSize:12, fontWeight:600, color:"var(--muted)",
              textTransform:"uppercase", letterSpacing:.6, marginBottom:8 };
const err = { fontSize:11, color:"var(--red)", marginTop:5 };

// ── TutorDash ─────────────────────────────────────────────────────────────────
export function TutorDash({ user, tutor, bookings, reviews,
                            onUpdateAvailability, onUpdateProfile }) {
  const [tab, setTab] = useState("overview");
  if (!tutor) return null;

  const { avg, count } = calcRating(reviews, user._id || user.id);
  const earnings = bookings.reduce(
    (s, b) => s + ((b.hourlyRate || tutor.hourlyRate) * Math.round((b.duration || 60) / 60)), 0
  );

  const weeklyAvailability = useMemo(
    () => availabilityMapFromPatterns(tutor.availability || []),
    [tutor.availability]
  );

  const schedulerBookings = useMemo(
    () => toSchedulerBookings(tutor.bookings || []),
    [tutor.bookings]
  );

  const TABS = ["overview","schedule","settings","reviews"];

  return (
    <div style={{ maxWidth:1000, margin:"0 auto", padding:"48px 36px" }}>

      {/* Header */}
      <div style={{ marginBottom:38 }}>
        <p style={{ color:"var(--muted)", fontSize:16, marginBottom:4 }}>Tutor Dashboard</p>
        <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
          <h1 className="sf" style={{ fontSize:46, fontWeight:700 }}>{tutor.name}</h1>
          {!tutor.meetingLink && (
            <span style={{ fontSize:12, padding:"5px 14px", borderRadius:20,
                           background:"rgba(224,82,82,.12)", color:"var(--red)",
                           border:"1px solid rgba(224,82,82,.3)", fontWeight:600,
                           cursor:"pointer" }}
              onClick={() => setTab("settings")}>
              ⚠ Add meeting link →
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)",
                    gap:16, marginBottom:38 }}>
        {[
          ["📅", bookings.length,           "Bookings"],
          ["⭐", avg > 0 ? avg : "—",       "Avg. Rating"],
          ["💬", reviews.length,             "Reviews"],
          ["💰", `$${Math.round(earnings)}`, "Est. Earnings"],
        ].map(([icon, val, label]) => (
          <div key={label} className="card" style={{ padding:22, textAlign:"center" }}>
            <div style={{ fontSize:24, marginBottom:6 }}>{icon}</div>
            <div className="sf" style={{ fontSize:30, fontWeight:700,
                                         color:"var(--gold)" }}>{val}</div>
            <div style={{ color:"var(--muted)", fontSize:13, marginTop:4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div style={{ display:"flex", gap:0, marginBottom:28,
                    borderBottom:"1px solid var(--bd)" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:"12px 24px", background:"none", fontSize:15, fontWeight:500,
            textTransform:"capitalize", transition:"color .2s", cursor:"pointer",
            color:        tab === t ? "var(--gold)"           : "var(--muted)",
            borderTop: "none", borderLeft: "none", borderRight: "none",
            borderBottom: tab === t ? "2px solid var(--gold)" : "2px solid transparent",
            marginBottom: -1, fontFamily:"inherit",
            position:"relative",
          }}>
            {t}
            {/* red dot on settings if meeting link missing */}
            {t === "settings" && !tutor.meetingLink && (
              <span style={{ position:"absolute", top:8, right:6,
                             width:7, height:7, borderRadius:"50%",
                             background:"var(--red)" }} />
            )}
          </button>
        ))}
      </div>

      {/* ── Overview ──────────────────────────────────────────────────────── */}
      {tab === "overview" && (
        <div>
          <h2 className="sf" style={{ fontSize:30, fontWeight:700, marginBottom:22 }}>
            Recent Bookings
          </h2>
          {bookings.length === 0 ? (
            <div className="card" style={{ padding:54, textAlign:"center" }}>
              <div style={{ fontSize:42, marginBottom:14 }}>📭</div>
              <p style={{ color:"var(--muted)" }}>
                No bookings yet. Open some schedule slots to get started!
              </p>
              <button className="btn-o" style={{ marginTop:20 }}
                onClick={() => setTab("schedule")}>
                Open Schedule →
              </button>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {bookings.slice().reverse().map(b => {
                const durMins = b.duration || 60;
                return (
                  <div key={b._id || b.id} className="card" style={{
                    padding:20, display:"flex", justifyContent:"space-between",
                    alignItems:"center", flexWrap:"wrap", gap:12,
                  }}>
                    <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                      <div style={{ width:40, height:40, borderRadius:"50%",
                                    background:"var(--acc)", display:"flex",
                                    alignItems:"center", justifyContent:"center",
                                    fontSize:14, fontWeight:700, color:"#fff" }}>
                        {(b.studentName || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight:600 }}>{b.studentName}</div>
                        <div style={{ color:"var(--muted)", fontSize:13 }}>
                          {formatDate(b.date)} at {fmt12(b.time)}
                          {durMins > 60 && (
                            <span style={{ marginLeft:6, color:"var(--acc)", fontSize:12 }}>
                              ({durMins / 60}h)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                      <span style={{ fontSize:12, padding:"4px 12px", borderRadius:20,
                                     fontWeight:600, background:"rgba(76,175,125,.15)",
                                     color:"var(--grn)" }}>
                        {b.status || "confirmed"}
                      </span>
                      <span style={{ fontWeight:700, color:"var(--gold)", fontSize:16 }}>
                        ${(b.hourlyRate || tutor.hourlyRate) * Math.round(durMins / 60)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Schedule ──────────────────────────────────────────────────────── */}
      {tab === "schedule" && (
        <div className="card" style={{ padding:30 }}>
          <h3 className="sf" style={{ fontSize:28, fontWeight:700, marginBottom:6 }}>
            Manage Availability
          </h3>
          <p style={{ color:"var(--muted)", fontSize:14, marginBottom:26 }}>
            Click any slot to toggle it open or closed. Booked sessions show student names.
            Your template repeats every week.
          </p>
          <CalendarScheduler
            mode="tutor"
            weeklyAvailability={weeklyAvailability}
            bookings={schedulerBookings}
            hourlyRate={tutor.hourlyRate}
            onUpdateAvailability={newMap =>
              onUpdateAvailability?.(patternsFromAvailabilityMap(newMap))
            }
          />

          {/* Upcoming list */}
          <div style={{ marginTop:30, paddingTop:20, borderTop:"1px solid var(--bd)" }}>
            <h4 className="sf" style={{ fontSize:20, fontWeight:700, marginBottom:14 }}>
              Upcoming Sessions
            </h4>
            {bookings.filter(b => b.status === "confirmed").length === 0 ? (
              <p style={{ color:"var(--muted)", fontSize:14 }}>No upcoming bookings.</p>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {bookings.filter(b => b.status === "confirmed").map((b, idx) => (
                  <div key={b._id || idx} style={{
                    display:"flex", justifyContent:"space-between", alignItems:"center",
                    padding:"12px 16px", borderRadius:8,
                    background:"var(--s2)", border:"1px solid var(--bd)",
                  }}>
                    <div>
                      <div style={{ fontWeight:600 }}>{b.studentName}</div>
                      <div style={{ fontSize:13, color:"var(--muted)" }}>
                        {formatDate(b.date)} at {fmt12(b.time)}
                        {b.duration > 60 && ` · ${b.duration/60}h session`}
                      </div>
                    </div>
                    <span style={{ fontSize:12, padding:"4px 12px", borderRadius:20,
                                   background:"rgba(76,175,125,.15)", color:"var(--grn)",
                                   fontWeight:600 }}>
                      Confirmed
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Settings ──────────────────────────────────────────────────────── */}
      {tab === "settings" && (
        <SettingsTab tutor={tutor} onSave={onUpdateProfile} />
      )}

      {/* ── Reviews ───────────────────────────────────────────────────────── */}
      {tab === "reviews" && (
        <div>
          {reviews.length === 0 ? (
            <div className="card" style={{ padding:54, textAlign:"center" }}>
              <div style={{ fontSize:42, marginBottom:14 }}>💬</div>
              <p style={{ color:"var(--muted)" }}>
                No reviews yet. Complete sessions to receive student feedback.
              </p>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {/* Rating breakdown */}
              <div className="card" style={{ padding:26, display:"flex",
                                             alignItems:"center", gap:24 }}>
                <div style={{ textAlign:"center" }}>
                  <div className="sf" style={{ fontSize:56, fontWeight:700,
                                               color:"var(--gold)", lineHeight:1 }}>{avg}</div>
                  <Stars rating={avg} size={22} />
                  <div style={{ color:"var(--muted)", fontSize:14, marginTop:8 }}>
                    {count} review{count !== 1 ? "s" : ""}
                  </div>
                </div>
                <div style={{ flex:1 }}>
                  {[5,4,3,2,1].map(n => {
                    const c = reviews.filter(r => r.rating === n).length;
                    return (
                      <div key={n} style={{ display:"flex", alignItems:"center",
                                            gap:10, marginBottom:7 }}>
                        <span style={{ fontSize:13, color:"var(--muted)",
                                       width:14, textAlign:"right" }}>{n}</span>
                        <span style={{ fontSize:12, color:"var(--gold)" }}>★</span>
                        <div style={{ flex:1, height:6, background:"var(--s2)",
                                      borderRadius:3, overflow:"hidden" }}>
                          <div style={{
                            width:`${reviews.length ? c/reviews.length*100 : 0}%`,
                            height:"100%", background:"var(--gold)", borderRadius:3,
                          }} />
                        </div>
                        <span style={{ fontSize:12, color:"var(--muted)", width:14 }}>{c}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Individual reviews */}
              {reviews.map(r => (
                <div key={r._id || r.id} className="card" style={{ padding:24 }}>
                  <div style={{ display:"flex", justifyContent:"space-between",
                                alignItems:"center", marginBottom:12 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <div style={{ width:38, height:38, borderRadius:"50%",
                                    background:"var(--acc)", display:"flex",
                                    alignItems:"center", justifyContent:"center",
                                    fontSize:14, fontWeight:700, color:"#fff" }}>
                        {(r.studentName || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight:600, fontSize:15 }}>{r.studentName}</div>
                        <div style={{ fontSize:12, color:"var(--muted)" }}>
                          {formatDate(r.date || r.createdAt)}
                        </div>
                      </div>
                    </div>
                    <Stars rating={r.rating} />
                  </div>
                  <p style={{ color:"var(--muted)", lineHeight:1.7, fontSize:14 }}>
                    {r.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
