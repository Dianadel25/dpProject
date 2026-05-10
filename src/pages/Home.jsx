import { TCard } from '../components/TutorCards';
import { clamp } from '../utils';

export function Home({ onNav, tutors, reviews }) {
  const feats = [
    { icon:"🎯", t:"Smart Matching", d:"Our filter system pairs you with tutors based on subject, expertise, availability, and budget." },
    { icon:"📅", t:"Instant Booking", d:"Browse real-time schedules, book a slot in seconds, and receive automatic confirmation." },
    { icon:"⭐", t:"Verified Reviews", d:"Every rating comes from a verified session — completely trustworthy, no exceptions." },
    { icon:"🔔", t:"Live Notifications", d:"Automated confirmations and reminders keep students and tutors perfectly synchronised." },
  ];

  return (
    <div>
      <section style={{ position:"relative",overflow:"hidden",padding:"100px 36px 90px",textAlign:"center" }} className="gbg">
        <div style={{ position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,background:"radial-gradient(circle,rgba(212,168,75,.07) 0%,transparent 68%)",pointerEvents:"none" }} />
        <div style={{ maxWidth:820,margin:"0 auto",position:"relative" }}>
          <div className="tag" style={{ marginBottom:28,fontSize:12,letterSpacing:2,textTransform:"uppercase" }}>Premium Tutoring Platform</div>
          <h1 className="sf fup" style={{ fontSize:clamp(48,80),fontWeight:700,lineHeight:1.05,marginBottom:22 }}>
            Learn from the<br/><em style={{ color:"var(--gold)",fontStyle:"italic" }}>very best.</em>
          </h1>
          <p style={{ fontSize:18,color:"var(--muted)",lineHeight:1.75,marginBottom:44,maxWidth:560,margin:"0 auto 44px" }}>
            Connect with expert tutors across every subject. Book sessions that fit your schedule, track your progress, and achieve results you'll be proud of.
          </p>
          <div style={{ display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap" }}>
            <button className="btn-g" style={{ fontSize:16,padding:"14px 38px" }} onClick={() => onNav("browse")}>Find Your Tutor</button>
            <button className="btn-o" style={{ fontSize:16,padding:"14px 38px" }} onClick={() => onNav("auth-register")}>Become a Tutor</button>
          </div>
          <div style={{ display:"flex",gap:48,justifyContent:"center",marginTop:64,flexWrap:"wrap" }}>
            {[ ["4.9★","Average Rating"],["200+","Expert Tutors"],["5,000+","Sessions Booked"] ].map(([v,l]) => (
              <div key={l}>
                <div className="sf" style={{ fontSize:38,fontWeight:700,color:"var(--gold)" }}>{v}</div>
                <div style={{ color:"var(--muted)",fontSize:14,marginTop:4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding:"80px 36px",maxWidth:1120,margin:"0 auto" }}>
        <h2 className="sf" style={{ fontSize:46,fontWeight:700,textAlign:"center",marginBottom:56 }}>
          How <em style={{ color:"var(--gold)",fontStyle:"italic" }}>Tutora</em> works
        </h2>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:24 }}>
          {feats.map((f,i) => (
            <div key={i} className="card fup" style={{ padding:30,animationDelay:`${i*0.1}s` }}>
              <div style={{ fontSize:36,marginBottom:18 }}>{f.icon}</div>
              <h3 className="sf" style={{ fontSize:24,fontWeight:700,marginBottom:10 }}>{f.t}</h3>
              <p style={{ color:"var(--muted)",fontSize:14,lineHeight:1.7 }}>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding:"0 36px 90px",maxWidth:1120,margin:"0 auto" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:38 }}>
          <h2 className="sf" style={{ fontSize:46,fontWeight:700 }}>Featured Tutors</h2>
          <button className="btn-gh" onClick={() => onNav("browse")} style={{ color:"var(--gold)" }}>See all →</button>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24 }}>
          {tutors.map(t => {
            const tutorId = t._id || t.id;
            return <TCard key={tutorId} tutor={t} reviews={reviews} onSelect={() => onNav("browse")} />;
          })}
        </div>
      </section>

      <footer style={{ borderTop:"1px solid var(--bd)",padding:32,textAlign:"center",color:"var(--muted)",fontSize:13 }}>
        <span className="sf" style={{ fontSize:22,color:"var(--txt)",display:"block",marginBottom:8 }}>✦ Tutora</span>
        © 2026 Tutora. All rights reserved.
      </footer>
    </div>
  );
}
