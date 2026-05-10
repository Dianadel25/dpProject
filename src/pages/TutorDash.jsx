import { useState } from 'react';
import { calcRating, initials } from '../utils';
import { Stars } from '../components/Stars';
import { DAYS, TIMES } from '../data/seedData';

export function TutorDash({ user, tutor, bookings, reviews, onUpdateSlot }) {
  const [tab, setTab] = useState("overview");
  if (!tutor) return null;
  
  const { avg, count } = calcRating(reviews, user._id);
  const earnings = bookings.length * (tutor?.hourlyRate || 0);

  return (
    <div style={{ maxWidth:1000,margin:"0 auto",padding:"48px 36px" }}>
      <div style={{ marginBottom:42 }}>
        <p style={{ color:"var(--muted)",fontSize:16,marginBottom:4 }}>Tutor Dashboard</p>
        <h1 className="sf" style={{ fontSize:48,fontWeight:700 }}>{tutor.name}</h1>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:38 }}>
        {[ ["📅",bookings.length,"Bookings"], ["⭐",avg>0?avg:"—","Avg. Rating"], ["💬",reviews.length,"Reviews"], ["💰",`$${earnings}`,"Est. Earnings"] ].map(([icon,val,label]) => (
          <div key={label} className="card" style={{ padding:22,textAlign:"center" }}>
            <div style={{ fontSize:24,marginBottom:6 }}>{icon}</div>
            <div className="sf" style={{ fontSize:30,fontWeight:700,color:"var(--gold)" }}>{val}</div>
            <div style={{ color:"var(--muted)",fontSize:13,marginTop:4 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"flex",gap:0,marginBottom:28,borderBottom:"1px solid var(--bd)" }}>
        {["overview","schedule","reviews"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding:"12px 24px",background:"none",fontSize:15,fontWeight:500,textTransform:"capitalize",transition:"color .2s",color:tab===t?"var(--gold)":"var(--muted)",borderBottom:tab===t?"2px solid var(--gold)":"2px solid transparent",marginBottom:-1 }}>{t}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div>
          <h2 className="sf" style={{ fontSize:30,fontWeight:700,marginBottom:22 }}>Recent Bookings</h2>
          {bookings.length === 0 ? (
            <div className="card" style={{ padding:54,textAlign:"center" }}>
              <div style={{ fontSize:42,marginBottom:14 }}>📭</div>
              <p style={{ color:"var(--muted)" }}>No bookings yet. Make sure your schedule has open slots!</p>
            </div>
          ) : (
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              {bookings.slice().reverse().map(b => (
                <div key={b._id || b.id} className="card" style={{ padding:20,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12 }}>
                  <div style={{ display:"flex",gap:14,alignItems:"center" }}>
                    <div style={{ width:40,height:40,borderRadius:"50%",background:"var(--acc)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700 }}>{b.studentName[0]}</div>
                    <div>
                      <div style={{ fontWeight:600 }}>{b.studentName}</div>
                      <div style={{ color:"var(--muted)",fontSize:13 }}>{b.slot.day} at {b.slot.time}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex",gap:10,alignItems:"center" }}>
                    <span style={{ fontSize:12,padding:"4px 12px",borderRadius:20,fontWeight:600,background:"rgba(76,175,125,.15)",color:"var(--grn)" }}>Confirmed</span>
                    <span style={{ fontWeight:700,color:"var(--gold)",fontSize:16 }}>${tutor.hourlyRate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "schedule" && (
        <div className="card" style={{ padding:30 }}>
          <h3 className="sf" style={{ fontSize:28,fontWeight:700,marginBottom:6 }}>Manage Availability</h3>
          <p style={{ color:"var(--muted)",fontSize:14,marginBottom:26 }}>Click slots to toggle availability. Booked slots are locked.</p>
          <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
            {DAYS.map(day => (
              <div key={day} style={{ display:"flex",alignItems:"center",gap:12,flexWrap:"wrap" }}>
                <span style={{ width:38,fontSize:11,fontWeight:700,color:"var(--muted)",textTransform:"uppercase",flexShrink:0 }}>{day}</span>
                <div style={{ display:"flex",flexWrap:"wrap",gap:7 }}>
                  {TIMES.map(t => {
                    const s = tutor.slots.find(sl => sl.day === day && sl.time === t);
                    if (!s) return null;
                    const booked = !!s.bookedBy;
                    const avail = s.available && !booked;
                    return (
                      <button key={t} disabled={booked} onClick={() => onUpdateSlot(s.id)} style={{ padding:"5px 13px",borderRadius:7,fontSize:12,fontWeight:500,transition:"all .15s",cursor:booked?"not-allowed":"pointer",background:booked?"rgba(224,82,82,.12)":avail?"rgba(76,175,125,.12)":"var(--s2)",color:booked?"var(--red)":avail?"var(--grn)":"var(--muted)",border:`1px solid ${booked?"rgba(224,82,82,.35)":avail?"rgba(76,175,125,.35)":"var(--bd)"}` }}>
                        {t}{booked?" 🔒":avail?" ✓":""}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex",gap:24,marginTop:22,fontSize:13,color:"var(--muted)",flexWrap:"wrap" }}>
            <span><span style={{ color:"var(--grn)" }}>✓ Green</span> = available</span>
            <span>Grey = unavailable</span>
            <span><span style={{ color:"var(--red)" }}>🔒 Red</span> = booked by student</span>
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <div>
          {reviews.length === 0 ? (
            <div className="card" style={{ padding:54,textAlign:"center" }}>
              <div style={{ fontSize:42,marginBottom:14 }}>💬</div>
              <p style={{ color:"var(--muted)" }}>No reviews yet. Complete sessions to receive student feedback.</p>
            </div>
          ) : (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              <div className="card" style={{ padding:26,display:"flex",alignItems:"center",gap:24 }}>
                <div style={{ textAlign:"center" }}>
                  <div className="sf" style={{ fontSize:58,fontWeight:700,color:"var(--gold)",lineHeight:1 }}>{avg}</div>
                  <Stars rating={avg} size={22} />
                  <div style={{ color:"var(--muted)",fontSize:14,marginTop:8 }}>{count} review{count!==1?"s":""}</div>
                </div>
                <div style={{ flex:1 }}>
                  {[5,4,3,2,1].map(n => {
                    const c = reviews.filter(r => r.rating === n).length;
                    return (
                      <div key={n} style={{ display:"flex",alignItems:"center",gap:10,marginBottom:7 }}>
                        <span style={{ fontSize:13,color:"var(--muted)",width:14,textAlign:"right" }}>{n}</span>
                        <span style={{ fontSize:12,color:"var(--gold)" }}>★</span>
                        <div style={{ flex:1,height:6,background:"var(--s2)",borderRadius:3,overflow:"hidden" }}>
                          <div style={{ width:`${reviews.length ? c/reviews.length*100 : 0}%`,height:"100%",background:"var(--gold)",borderRadius:3 }} />
                        </div>
                        <span style={{ fontSize:12,color:"var(--muted)",width:14 }}>{c}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {reviews.map(r => (
                <div key={r._id || r.id} className="card" style={{ padding:24 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
                    <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                      <div style={{ width:38,height:38,borderRadius:"50%",background:"var(--acc)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700 }}>{r.studentName[0]}</div>
                      <div>
                        <div style={{ fontWeight:600,fontSize:15 }}>{r.studentName}</div>
                        <div style={{ fontSize:12,color:"var(--muted)" }}>{r.date}</div>
                      </div>
                    </div>
                    <Stars rating={r.rating} />
                  </div>
                  <p style={{ color:"var(--muted)",lineHeight:1.7,fontSize:14 }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
