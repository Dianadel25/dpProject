import { initials } from '../utils';

export function StudentDash({ user, bookings, tutors, onReview, onBrowse, onViewTutor }) {
  const upcoming = bookings.filter(b => b.status === "confirmed");

  return (
    <div style={{ maxWidth:1000,margin:"0 auto",padding:"48px 36px" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:44,flexWrap:"wrap",gap:20 }}>
        <div>
          <p style={{ color:"var(--muted)",fontSize:16,marginBottom:4 }}>Good to see you,</p>
          <h1 className="sf" style={{ fontSize:48,fontWeight:700,color:"var(--gold)",fontStyle:"italic" }}>{user.name.split(" ")[0]}.</h1>
        </div>
        <button className="btn-g" style={{ alignSelf:"center" }} onClick={onBrowse}>Find a Tutor →</button>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,marginBottom:44 }}>
        {[ ["📅","Upcoming Sessions",upcoming.length], ["✅","Total Booked",bookings.length], ["⭐","Reviews Given",bookings.filter(b => b.reviewed).length] ].map(([icon,label,val]) => (
          <div key={label} className="card" style={{ padding:26,textAlign:"center" }}>
            <div style={{ fontSize:30,marginBottom:8 }}>{icon}</div>
            <div className="sf" style={{ fontSize:38,fontWeight:700,margin:"6px 0" }}>{val}</div>
            <div style={{ color:"var(--muted)",fontSize:14 }}>{label}</div>
          </div>
        ))}
      </div>

      <h2 className="sf" style={{ fontSize:32,fontWeight:700,marginBottom:22 }}>Your Bookings</h2>
      {bookings.length === 0 ? (
        <div className="card" style={{ padding:64,textAlign:"center" }}>
          <div style={{ fontSize:50,marginBottom:18 }}>📚</div>
          <h3 className="sf" style={{ fontSize:28,marginBottom:12 }}>No bookings yet</h3>
          <p style={{ color:"var(--muted)",marginBottom:28 }}>Find a tutor and book your first session today.</p>
          <button className="btn-g" onClick={onBrowse}>Browse Tutors</button>
        </div>
      ) : (
        <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
          {bookings.slice().reverse().map(b => {
            const tutorId = b.tutorId || b.tutor._id || b.tutor?.id;
            const t = tutors.find(u => u._id === tutorId || u.id === tutorId);
            return (
              <div key={b._id || b.id} className="card" style={{ padding:24,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:16 }}>
                <div style={{ display:"flex",gap:16,alignItems:"center" }}>
                  <div style={{ width:48,height:48,borderRadius:"50%",background:t?.avatarColor||"var(--acc)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:16 }}>{initials(b.tutorName)}</div>
                  <div>
                    <div className="sf" style={{ fontSize:20,fontWeight:700 }}>{b.tutorName}</div>
                    <div style={{ color:"var(--muted)",fontSize:14 }}>{b.slot.day} at {b.slot.time} · Booked {b.date}</div>
                  </div>
                </div>
                <div style={{ display:"flex",gap:10,alignItems:"center",flexWrap:"wrap" }}>
                  <span style={{ fontSize:12,padding:"5px 14px",borderRadius:20,fontWeight:600,background:"rgba(76,175,125,.15)",color:"var(--grn)" }}>Confirmed</span>
                  <button className="btn-o" style={{ padding:"8px 18px",fontSize:13 }} onClick={() => t && onViewTutor(t._id || t.id)}>View Tutor</button>
                  {!b.reviewed
                    ? <button className="btn-g" style={{ padding:"8px 18px",fontSize:13 }} onClick={() => onReview(b)}>Leave Review</button>
                    : <span style={{ fontSize:13,color:"var(--muted)" }}>✓ Reviewed</span>
                  }
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
