// src/components/BookingModal.jsx
import { fmt12, detectLinkPlatform } from '../utils';

const MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];

function formatSlotDate(dateVal) {
  if (!dateVal) return "—";
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (isNaN(d)) return String(dateVal);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function BookingModal({ tutor, slot, onConfirm, onClose }) {
  const durMins   = slot.duration || 60;
  const durHours  = Math.round(durMins / 60);
  const totalCost = tutor.hourlyRate * durHours;

  const dateLabel = formatSlotDate(slot.date);
  const timeLabel = fmt12(slot.time);
  const platform  = detectLinkPlatform(tutor.meetingLink);

  const rows = [
    ["👤", "Tutor",    tutor.name],
    ["📅", "Date",     dateLabel],
    ["🕐", "Time",     timeLabel],
    ["⏱", "Duration", `${durHours}h (${durMins} min)`],
    ["💰", "Rate",     `$${tutor.hourlyRate}/hr`],
    ["💵", "Total",    `$${totalCost}`],
  ];

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.82)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  zIndex:1000, padding:20, animation:"fin .2s ease" }}>
      <div className="card fup" style={{ padding:40, maxWidth:480, width:"100%",
                                         maxHeight:"92vh", overflowY:"auto" }}>

        <h3 className="sf" style={{ fontSize:34, fontWeight:700, marginBottom:6 }}>
          Confirm Booking
        </h3>
        <p style={{ color:"var(--muted)", marginBottom:28, lineHeight:1.6 }}>
          Review the details of your upcoming session before confirming.
        </p>

        {/* Session details */}
        <div style={{ background:"var(--s2)", borderRadius:12,
                      padding:20, marginBottom:20 }}>
          {rows.map(([icon, label, val]) => (
            <div key={label} style={{
              display:"flex", justifyContent:"space-between", alignItems:"center",
              padding:"10px 0", borderBottom:"1px solid var(--bd)",
            }}>
              <span style={{ color:"var(--muted)", fontSize:14 }}>{icon} {label}</span>
              <span style={{ fontWeight:600, fontSize:14,
                             color: label === "Total" ? "var(--gold)" : "var(--txt)" }}>
                {val}
              </span>
            </div>
          ))}
        </div>

        {/* Meeting link preview */}
        {tutor.meetingLink && platform ? (
          <div style={{
            background:"rgba(107,127,212,.08)",
            border:"1px solid rgba(107,127,212,.25)",
            borderRadius:10, padding:"14px 18px",
            display:"flex", alignItems:"center", justifyContent:"space-between",
            gap:12, marginBottom:20, flexWrap:"wrap",
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:22 }}>{platform.icon}</span>
              <div>
                <div style={{ fontWeight:600, fontSize:14, color:"var(--txt)" }}>
                  {platform.name} ready for your session
                </div>
                <div style={{ fontSize:12, color:"var(--muted)", marginTop:3 }}>
                  The link will appear in your booking dashboard — no extra setup needed.
                </div>
              </div>
            </div>
            <a href={tutor.meetingLink} target="_blank" rel="noreferrer"
              style={{ fontSize:12, color:"var(--acc)", fontWeight:500,
                       textDecoration:"none", whiteSpace:"nowrap" }}>
              Preview ↗
            </a>
          </div>
        ) : (
          <div style={{
            background:"rgba(212,168,75,.06)", border:"1px solid rgba(212,168,75,.2)",
            borderRadius:10, padding:"12px 16px", marginBottom:20,
            fontSize:13, color:"var(--muted)", lineHeight:1.6,
          }}>
            🔗 Your tutor will share a meeting link shortly after booking.
          </div>
        )}

        {/* Confirmation notice */}
        <div style={{
          background:"rgba(76,175,125,.08)", border:"1px solid rgba(76,175,125,.25)",
          borderRadius:10, padding:"12px 16px", fontSize:13,
          color:"var(--grn)", marginBottom:24, lineHeight:1.6,
        }}>
          ✓ A confirmation will be sent to both parties immediately.
          The tutor's calendar will update instantly.
        </div>

        <div style={{ display:"flex", gap:12 }}>
          <button className="btn-o" style={{ flex:1 }} onClick={onClose}>
            Cancel
          </button>
          <button className="btn-g" style={{ flex:2, fontSize:15, padding:"13px" }}
            onClick={() => onConfirm(tutor, slot)}>
            Confirm &amp; Book ${totalCost}
          </button>
        </div>
      </div>
    </div>
  );
}
