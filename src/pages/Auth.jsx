import { useState } from 'react';
import { SUBJECTS, EXPERTISE, DAYS, TIMES } from '../data/seedData';

export function Auth({ mode, setMode, role, setRole, onLogin, onRegister }) {
  const [f, setF] = useState({ name:"",email:"",password:"",phone:"",subjects:[],experience:"",expertise:"",hourlyRate:"",bio:"" });
  const [sched, setSched] = useState({});
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const toggleSubj = s => set("subjects", f.subjects.includes(s) ? f.subjects.filter(x => x !== s) : [...f.subjects, s]);
  const toggleSlot = (day, time) => setSched(p => { const d = p[day] || []; return { ...p, [day]: d.includes(time) ? d.filter(t => t !== time) : [...d, time] }; });

  const submit = () => {
    if (mode === "login") { onLogin(f.email, f.password); return; }
    if (!f.name || !f.email || !f.password) return;
    if (role === "tutor" && (!f.subjects.length || !f.expertise || !f.hourlyRate || !f.experience)) return;
    onRegister({ ...f, experience: Number(f.experience), hourlyRate: Number(f.hourlyRate), scheduleAvailability: sched });
  };

  const isTutor = mode === "register" && role === "tutor";

  return (
    <div style={{ minHeight:"calc(100vh - 64px)",display:"flex",alignItems:"center",justifyContent:"center",padding:32,position:"relative" }} className="gbg">
      <div style={{ position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:500,height:500,background:"radial-gradient(circle,rgba(212,168,75,.05) 0%,transparent 70%)",pointerEvents:"none" }} />
      <div className="card fup" style={{ padding:40,width:"100%",maxWidth:isTutor?700:480,maxHeight:"88vh",overflowY:"auto",position:"relative",zIndex:1 }}>
        <h2 className="sf" style={{ fontSize:36,fontWeight:700,marginBottom:6,textAlign:"center" }}>
          {mode === "login" ? "Welcome back" : "Join Tutora"}
        </h2>
        <p style={{ color:"var(--muted)",textAlign:"center",marginBottom:32,fontSize:15 }}>
          {mode === "login" ? "Sign in to your account" : "Create your free account"}
        </p>

        {mode === "register" && (
          <div style={{ display:"flex",background:"var(--s2)",borderRadius:10,padding:4,marginBottom:28 }}>
            {["student","tutor"].map(r => (
              <button key={r} onClick={() => setRole(r)} style={{ flex:1,padding:"10px",borderRadius:8,fontSize:14,fontWeight:600,transition:"all .2s",background:role===r?"var(--gold)":"transparent",color:role===r?"#0B0E17":"var(--muted)" }}>
                {r==="student" ? "🎓 I'm a Student" : "👨‍🏫 I'm a Tutor"}
              </button>
            ))}
          </div>
        )}

        <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
          {mode === "register" && <input className="inp" placeholder="Full Name" value={f.name} onChange={e => set("name", e.target.value)} />}
          <input className="inp" type="email" placeholder="Email address" value={f.email} onChange={e => set("email", e.target.value)} />
          <input className="inp" type="password" placeholder="Password" value={f.password} onChange={e => set("password", e.target.value)} />
          {mode === "register" && <input className="inp" placeholder="Phone number (optional)" value={f.phone} onChange={e => set("phone", e.target.value)} />}

          {isTutor && (
            <>
              <div style={{ height:1,background:"var(--bd)",margin:"6px 0" }} />
              <p style={{ fontWeight:600,fontSize:12,color:"var(--muted)",textTransform:"uppercase",letterSpacing:.6 }}>Tutor Details</p>
              <div>
                <label style={{ fontSize:13,color:"var(--muted)",marginBottom:9,display:"block" }}>Subjects you teach</label>
                <div style={{ display:"flex",flexWrap:"wrap",gap:7 }}>
                  {SUBJECTS.map(s => (
                    <button key={s} onClick={() => toggleSubj(s)} style={{ padding:"6px 14px",borderRadius:20,fontSize:13,fontWeight:500,transition:"all .15s",background:f.subjects.includes(s)?"var(--gold)":"var(--s2)",color:f.subjects.includes(s)?"#0B0E17":"var(--muted)",border:`1px solid ${f.subjects.includes(s)?"var(--gold)":"var(--bd)"}` }}>{s}</button>
                  ))}
                </div>
              </div>

              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12 }}>
                {[ ["Experience (years)","experience","number","e.g. 5"], ["Hourly Rate ($)","hourlyRate","number","e.g. 75"] ].map(([label,key,type,ph]) => (
                  <div key={key}>
                    <label style={{ fontSize:12,color:"var(--muted)",marginBottom:7,display:"block" }}>{label}</label>
                    <input className="inp" type={type} placeholder={ph} value={f[key]} onChange={e => set(key, e.target.value)} />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize:12,color:"var(--muted)",marginBottom:7,display:"block" }}>Expertise Level</label>
                  <select className="inp" value={f.expertise} onChange={e => set("expertise", e.target.value)}>
                    <option value="">Select…</option>
                    {EXPERTISE.map(e => <option key={e}>{e}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize:12,color:"var(--muted)",marginBottom:7,display:"block" }}>Bio</label>
                <textarea className="inp" placeholder="Tell students about your background, teaching style, and specialities…" value={f.bio} onChange={e => set("bio", e.target.value)} style={{ minHeight:90 }} />
              </div>

              <div>
                <label style={{ fontSize:12,color:"var(--muted)",marginBottom:12,display:"block" }}>Available Schedule — click slots to toggle</label>
                <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
                  {DAYS.map(day => (
                    <div key={day} style={{ display:"flex",alignItems:"center",gap:10,flexWrap:"wrap" }}>
                      <span style={{ width:36,fontSize:11,fontWeight:700,color:"var(--muted)",textTransform:"uppercase" }}>{day}</span>
                      <div style={{ display:"flex",flexWrap:"wrap",gap:5 }}>
                        {TIMES.map(t => {
                          const on = sched[day]?.includes(t);
                          return (
                            <button key={t} onClick={() => toggleSlot(day, t)} style={{ padding:"4px 10px",borderRadius:6,fontSize:12,fontWeight:500,transition:"all .15s",background:on?"var(--gold)":"var(--s2)",color:on?"#0B0E17":"var(--muted)",border:`1px solid ${on?"var(--gold)":"var(--bd)"}` }}>{t}</button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <button className="btn-g" style={{ marginTop:8,width:"100%",padding:"14px",fontSize:16 }} onClick={submit}>
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>

          <p style={{ textAlign:"center",color:"var(--muted)",fontSize:14 }}>
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setMode(mode === "login" ? "register" : "login")} style={{ background:"none",color:"var(--gold)",fontSize:14,fontWeight:600 }}>
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>

          {mode === "login" && (
            <div style={{ textAlign:"center",padding:16,background:"var(--s2)",borderRadius:10,fontSize:13,color:"var(--muted)",lineHeight:1.7 }}>
              <strong style={{ color:"var(--txt)",display:"block",marginBottom:4 }}>Demo accounts</strong>
              eleanor@tutora.com / pass (tutor)<br/>
              Register as a student to book sessions
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
