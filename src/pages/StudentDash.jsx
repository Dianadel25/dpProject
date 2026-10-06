// src/pages/StudentDash.jsx
import { initials } from '../utils';

const MONTHS_S = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function formatDate(raw) {
  if (!raw) return "—";
  const d = new Date(raw);
  if (isNaN(d)) return String(raw).split("T")[0];
  return `${d.getDate()} ${MONTHS_S[d.getMonth()]} ${d.getFullYear()}`;
}

function fmt12(timeStr) {
  if (!timeStr) return "—";
  const h = parseInt(timeStr.split(":")[0], 10);
  if (h === 0)  return "12:00 AM";
  if (h < 12)   return `${h}:00 AM`;
  if (h === 12) return "12:00 PM";
  return `${h - 12}:00 PM`;
}

function detectLinkPlatform(url) {
  if (!url) return "Join Session";
  if (url.includes("meet.google")) return "Join Google Meet";
  if (url.includes("zoom.us"))     return "Join Zoom";
  if (url.includes("teams.micro")) return "Join Teams";
  if (url.includes("whereby"))     return "Join Whereby";
  if (url.includes("webex"))       return "Join Webex";
  return "Join Session";
}

function detectPlatformIcon(url) {
  if (!url) return "🔗";
  if (url.includes("meet.google")) return "🎥";
  if (url.includes("zoom.us"))     return "📹";
  if (url.includes("teams.micro")) return "💼";
  return "🔗";
}

export function StudentDash({ user, bookings, tutors, onReview, onBrowse, onViewTutor }) {
  const upcoming = bookings.filter(b => b.status === "confirmed");

  return (
    <div style={{ maxWidth:1000, margin:"0 auto", padding:"48px 36px" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between",
                    alignItems:"flex-start", marginBottom:44,
                    flexWrap:"wrap", gap:20 }}>
        <div>
          <p style={{ color:"var(--muted)", fontSize:16, marginBottom:4 }}>Good to see you,</p>
          <h1 className="sf" style={{ fontSize:48, fontWeight:700,
                                      color:"var(--gold)", fontStyle:"italic" }}>
            {user.name.split(" ")[0]}.
          </h1>
        </div>
        <button className="btn-g" style={{ alignSelf:"center" }} onClick={onBrowse}>
          Find a Tutor →
        </button>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)",
                    gap:20, marginBottom:44 }}>
        {[
          ["📅","Upcoming Sessions",  upcoming.length],
          ["✅","Total Booked",       bookings.length],
          ["⭐","Reviews Given",      bookings.filter(b => b.reviewed).length],
        ].map(([icon, label, val]) => (
          <div key={label} className="card" style={{ padding:26, textAlign:"center" }}>
            <div style={{ fontSize:30, marginBottom:8 }}>{icon}</div>
            <div className="sf" style={{ fontSize:38, fontWeight:700,
                                         margin:"6px 0" }}>{val}</div>
            <div style={{ color:"var(--muted)", fontSize:14 }}>{label}</div>
          </div>
        ))}
      </div>

      <h2 className="sf" style={{ fontSize:32, fontWeight:700, marginBottom:22 }}>
        Your Bookings
      </h2>

      {bookings.length === 0 ? (
        <div className="card" style={{ padding:64, textAlign:"center" }}>
          <div style={{ fontSize:50, marginBottom:18 }}>📚</div>
          <h3 className="sf" style={{ fontSize:28, marginBottom:12 }}>No bookings yet</h3>
          <p style={{ color:"var(--muted)", marginBottom:28 }}>
            Find a tutor and book your first session today.
          </p>
          <button className="btn-g" onClick={onBrowse}>Browse Tutors</button>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
          {bookings.slice().reverse().map(b => {
            const tutorId = b.tutorId?._id || b.tutorId || b.tutor?._id || b.tutor?.id;
            const t       = tutors.find(u => String(u._id || u.id) === String(tutorId));

            const dateLabel = formatDate(b.date);
            const timeLabel = fmt12(b.time);
            const durMins   = b.duration || 60;
            const durLabel  = durMins >= 120 ? `${durMins/60}h` : `${durMins}min`;

            // Meeting link from the tutor's profile
            const meetingLink = t?.meetingLink || b.meetingLink || null;
            const btnLabel    = detectLinkPlatform(meetingLink);
            const btnIcon     = detectPlatformIcon(meetingLink);
            const isUpcoming  = b.status === "confirmed";

            return (
              <div key={b._id || b.id} className="card" style={{ overflow:"hidden" }}>
                {/* Main booking row */}
                <div style={{
                  padding:24, display:"flex", justifyContent:"space-between",
                  alignItems:"center", flexWrap:"wrap", gap:16,
                }}>
                  <div style={{ display:"flex", gap:16, alignItems:"center" }}>
                    <div style={{
                      width:50, height:50, borderRadius:"50%",
                      background: t?.avatarColor || "var(--acc)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontWeight:700, fontSize:18, color:"#fff",
                    }}>
                      {initials(b.tutorName || "?")}
                    </div>
                    <div>
                      <div className="sf" style={{ fontSize:20, fontWeight:700 }}>
                        {b.tutorName}
                      </div>
                      <div style={{ color:"var(--muted)", fontSize:14, marginTop:2 }}>
                        {dateLabel} at {timeLabel}
                        {durMins > 60 && (
                          <span style={{ marginLeft:7, fontSize:12,
                                         color:"var(--acc)", fontWeight:500 }}>
                            ({durLabel})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display:"flex", gap:10, alignItems:"center",
                                flexWrap:"wrap" }}>
                    <span style={{ fontSize:12, padding:"5px 14px", borderRadius:20,
                                   fontWeight:600,
                                   background:"rgba(76,175,125,.15)",
                                   color:"var(--grn)" }}>
                      Confirmed
                    </span>
                    {t && (
                      <button className="btn-o"
                        style={{ padding:"8px 18px", fontSize:13 }}
                        onClick={() => onViewTutor(t._id || t.id)}>
                        View Profile
                      </button>
                    )}
                    {!b.reviewed
                      ? (
                        <button className="btn-g"
                          style={{ padding:"8px 18px", fontSize:13 }}
                          onClick={() => onReview(b)}>
                          Leave Review
                        </button>
                      ) : (
                        <span style={{ fontSize:13, color:"var(--muted)" }}>✓ Reviewed</span>
                      )
                    }
                  </div>
                </div>

                {/* Meeting link bar — shown only when there's a link */}
                {meetingLink && isUpcoming && (
                  <div style={{
                    borderTop:"1px solid var(--bd)",
                    background:"rgba(107,127,212,.06)",
                    padding:"14px 24px",
                    display:"flex", alignItems:"center",
                    justifyContent:"space-between", flexWrap:"wrap", gap:12,
                  }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ fontSize:18 }}>{btnIcon}</span>
                      <div>
                        <div style={{ fontSize:13, fontWeight:600, color:"var(--txt)" }}>
                          Your lesson link is ready
                        </div>
                        <div style={{ fontSize:12, color:"var(--muted)", marginTop:2 }}>
                          Click to join at the scheduled time · no other setup needed
                        </div>
                      </div>
                    </div>
                    <a
                      href={meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display:"inline-flex", alignItems:"center", gap:8,
                        background:"linear-gradient(135deg,#6B7FD4,#4B5FB4)",
                        color:"#fff", padding:"10px 22px", borderRadius:8,
                        fontWeight:600, fontSize:14, textDecoration:"none",
                        fontFamily:"'Outfit',sans-serif",
                        transition:"all .2s", flexShrink:0,
                      }}
                    >
                      {btnIcon} {btnLabel}
                    </a>
                  </div>
                )}

                {/* No meeting link warning */}
                {!meetingLink && isUpcoming && (
                  <div style={{
                    borderTop:"1px solid var(--bd)",
                    background:"rgba(224,82,82,.05)",
                    padding:"10px 24px",
                    display:"flex", alignItems:"center", gap:8,
                  }}>
                    <span style={{ fontSize:13, color:"var(--muted)" }}>
                      🔗 Meeting link not yet set — your tutor will share it shortly.
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
