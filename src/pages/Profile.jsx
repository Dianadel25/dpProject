import { useState } from 'react';
import { calcRating, initials } from '../utils';
import { Stars } from '../components/Stars';
import { SlotBtn } from '../components/SlotBtn';
import { ReviewCard } from '../components/ReviewCard';
import { DAYS } from '../data/seedData';

export function Profile({ tutor, reviews, onBook, currentUser, onBack, onAuthRequired }) {
  const tutorId = tutor._id || tutor.id;
  const { avg, count } = calcRating(reviews, tutorId);
  const [tab, setTab] = useState("about");
  const openSlots = tutor.slots.filter(s => s.available && !s.bookedBy);
  const byDay = DAYS.reduce((a, d) => { a[d] = openSlots.filter(s => s.day === d); return a; }, {});

  return (
    <div style={{ maxWidth:1100,margin:"0 auto",padding:"48px 36px" }}>
      <button className="btn-gh" style={{ marginBottom:24 }} onClick={onBack}>← Back to results</button>

      <div className="card fup" style={{ padding:36,marginBottom:26 }}>
        <div style={{ display:"grid",gridTemplateColumns:"auto 1fr auto",gap:28,alignItems:"start",flexWrap:"wrap" }}>
          <div style={{ width:90,height:90,borderRadius:"50%",background:tutor.avatarColor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,fontWeight:700,color:"#fff" }}>{initials(tutor.name)}</div>
          <div>
            <h1 className="sf" style={{ fontSize:40,fontWeight:700,marginBottom:8 }}>{tutor.name}</h1>
            <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12,flexWrap:"wrap" }}>
              <Stars rating={avg} size={18} />
              <span style={{ fontWeight:600 }}>{avg>0?avg:"—"}</span>
              <span style={{ color:"var(--muted)" }}>({count} review{count!==1?"s":""})</span>
              <span style={{ color:"var(--bd2)" }}>·</span>
              <span style={{ color:"var(--muted)" }}>{tutor.experience} years exp</span>
              <span style={{ color:"var(--bd2)" }}>·</span>
              <span className="taga">{tutor.expertise}</span>
            </div>
            <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>{tutor.subjects.map(s => <span key={s} className="tag">{s}</span>)}</div>
          </div>
          <div style={{ textAlign:"center",minWidth:160 }}>
            <div className="sf" style={{ fontSize:44,fontWeight:700,color:"var(--gold)" }}>${tutor.hourlyRate}</div>
            <div style={{ color:"var(--muted)",fontSize:14,marginBottom:20 }}>per hour</div>
            <button className="btn-g" style={{ width:"100%",padding:"13px",fontSize:15 }}
              onClick={() => {
                if (!currentUser) { onAuthRequired(); return; }
                if (currentUser.role !== "student") return;
                setTab("schedule");
              }}>
              {!currentUser ? "Sign in to Book" : currentUser.role !== "student" ? "Students Only" : "Book a Session"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ display:"flex",gap:0,marginBottom:24,borderBottom:"1px solid var(--bd)" }}>
        {["about","schedule","reviews"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding:"12px 26px",background:"none",fontSize:15,fontWeight:500,textTransform:"capitalize",transition:"color .2s",color:tab===t?"var(--gold)":"var(--muted)",borderBottom:tab===t?"2px solid var(--gold)":"2px solid transparent",marginBottom:-1 }}>{t}</button>
        ))}
      </div>

      {tab==="about" && (
        <div style={{ display:"grid",gridTemplateColumns:"1fr 310px",gap:24 }}>
          <div className="card" style={{ padding:30 }}>
            <h3 className="sf" style={{ fontSize:28,fontWeight:700,marginBottom:16 }}>About</h3>
            <p style={{ color:"var(--muted)",lineHeight:1.8,fontSize:15 }}>{tutor.bio}</p>
          </div>
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontSize:16,fontWeight:600,marginBottom:16 }}>Quick Stats</h3>
            {[ ["📚","Experience",`${tutor.experience} years`], ["🎓","Expertise",tutor.expertise], ["💰","Rate",`$${tutor.hourlyRate}/hr`], ["📅","Open Slots",`${openSlots.length} available`] ].map(([icon,label,val]) => (
              <div key={label} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:"1px solid var(--bd)" }}>
                <span style={{ color:"var(--muted)",fontSize:14 }}>{icon} {label}</span>
                <span style={{ fontWeight:500,fontSize:14 }}>{val}</span>
              </div>
            ))}
            {tutor.phone && (
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:11 }}>
                <span style={{ color:"var(--muted)",fontSize:14 }}>📞 Contact</span>
                <span style={{ fontSize:13,color:"var(--acc)" }}>{tutor.phone}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {tab==="schedule" && (
        <div className="card" style={{ padding:30 }}>
          <h3 className="sf" style={{ fontSize:28,fontWeight:700,marginBottom:6 }}>Available Sessions</h3>
          <p style={{ color:"var(--muted)",fontSize:14,marginBottom:28 }}>Click any time slot to book your session.</p>
          {openSlots.length === 0 ? (
            <div style={{ textAlign:"center",padding:60,color:"var(--muted)" }}>
              <div style={{ fontSize:42,marginBottom:14 }}>📅</div>
              <p>No available slots right now. Check back soon or contact the tutor directly.</p>
            </div>
          ) : (
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:20 }}>
              {DAYS.map(day => byDay[day].length > 0 && (
                <div key={day}>
                  <div style={{ fontSize:12,fontWeight:700,color:"var(--muted)",textTransform:"uppercase",letterSpacing:1,marginBottom:10,padding:"0 4px" }}>{day}</div>
                  <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                    {byDay[day].map(slot => (
                      <SlotBtn key={slot.id} slot={slot} onSelect={() => {
                        if (!currentUser) { onAuthRequired(); return; }
                        if (currentUser.role !== "student") return;
                        onBook(slot);
                      }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab==="reviews" && (
        <div>
          {reviews.length === 0 ? (
            <div className="card" style={{ padding:60,textAlign:"center",color:"var(--muted)" }}>
              <div style={{ fontSize:42,marginBottom:14 }}>💬</div>
              <p>No reviews yet — be the first to leave one after your session!</p>
            </div>
          ) : (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              {reviews.map(r => <ReviewCard key={r._id || r.id} review={r} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
