// src/pages/Auth.jsx
import { useState } from 'react';
import { isValidUrl } from '../utils';
import { SUBJECTS, EXPERTISE } from '../data/seedData';

const LINK_HINTS = ["https://meet.google.com/xxx-xxxx-xxx",
                    "https://zoom.us/j/123456789",
                    "https://teams.microsoft.com/l/meetup-join/..."];

// ── small helpers ─────────────────────────────────────────────────────────────
function Field({ label, children, error, hint }) {
  return (
    <div>
      <label style={{ display:"block", fontSize:12, fontWeight:600,
                      color:"var(--muted)", textTransform:"uppercase",
                      letterSpacing:.6, marginBottom:8 }}>
        {label}
      </label>
      {children}
      {hint  && !error && <p style={{ fontSize:11, color:"var(--muted)", marginTop:5 }}>{hint}</p>}
      {error && <p style={{ fontSize:11, color:"var(--red)",  marginTop:5 }}>⚠ {error}</p>}
    </div>
  );
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export function Auth({ mode, setMode, role, setRole, onLogin, onRegister }) {
  const isTutor = mode === "register" && role === "tutor";

  const [f, setF] = useState({
    name: "", email: "", password: "", phone: "",
    subjects: [], experience: "", expertise: "", hourlyRate: "",
    bio: "", meetingLink: "",
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => {
    setF(p => ({ ...p, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: "" }));
  };

  const toggleSubj = (s) =>
    set("subjects", f.subjects.includes(s)
      ? f.subjects.filter(x => x !== s)
      : [...f.subjects, s]);

  // ── validation ──────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (mode === "register") {
      if (!f.name.trim())     e.name     = "Full name is required";
      if (!f.email.trim())    e.email    = "Email is required";
      if (f.password.length < 8) e.password = "Password must be at least 8 characters";
    }
    if (mode === "login") {
      if (!f.email.trim())  e.email    = "Email is required";
      if (!f.password)      e.password = "Password is required";
    }
    if (isTutor) {
      if (!f.subjects.length)           e.subjects    = "Select at least one subject";
      if (!f.expertise)                 e.expertise   = "Select your expertise level";
      if (!f.experience || isNaN(Number(f.experience)) || Number(f.experience) < 0)
                                        e.experience  = "Enter valid years of experience";
      if (!f.hourlyRate || isNaN(Number(f.hourlyRate)) || Number(f.hourlyRate) <= 0)
                                        e.hourlyRate  = "Enter a valid hourly rate";
      if (!f.meetingLink.trim())        e.meetingLink = "Meeting link is required";
      else if (!isValidUrl(f.meetingLink)) e.meetingLink = "Enter a valid URL (https://...)";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    if (mode === "login") {
      onLogin(f.email, f.password);
      return;
    }
    onRegister({
      name:        f.name.trim(),
      email:       f.email.trim().toLowerCase(),
      password:    f.password,
      phone:       f.phone.trim(),
      subjects:    f.subjects,
      experience:  Number(f.experience),
      expertise:   f.expertise,
      hourlyRate:  Number(f.hourlyRate),
      bio:         f.bio.trim(),
      meetingLink: f.meetingLink.trim(),
    });
  };

  // ── detect platform for placeholder hint ─────────────────────────────────
  const linkPlaceholder = LINK_HINTS[Math.floor(Math.random() * LINK_HINTS.length)];

  return (
    <div style={{ minHeight:"calc(100vh - 64px)", display:"flex",
                  alignItems:"center", justifyContent:"center",
                  padding:32, position:"relative" }} className="gbg">
      {/* glow */}
      <div style={{ position:"absolute", top:"50%", left:"50%",
                    transform:"translate(-50%,-50%)",
                    width:500, height:500,
                    background:"radial-gradient(circle,rgba(212,168,75,.05) 0%,transparent 70%)",
                    pointerEvents:"none" }} />

      <div className="card fup" style={{
        padding:40, width:"100%",
        maxWidth: isTutor ? 680 : 460,
        maxHeight:"90vh", overflowY:"auto",
        position:"relative", zIndex:1,
      }}>
        {/* Header */}
        <h2 className="sf" style={{ fontSize:34, fontWeight:700,
                                    marginBottom:6, textAlign:"center" }}>
          {mode === "login" ? "Welcome back" : "Join Tutora"}
        </h2>
        <p style={{ color:"var(--muted)", textAlign:"center",
                    marginBottom:28, fontSize:15 }}>
          {mode === "login" ? "Sign in to your account" : "Create your free account"}
        </p>

        {/* Role switcher */}
        {mode === "register" && (
          <div style={{ display:"flex", background:"var(--s2)",
                        borderRadius:10, padding:4, marginBottom:28 }}>
            {[["student","🎓  I'm a Student"],["tutor","👨‍🏫  I'm a Tutor"]].map(([r, label]) => (
              <button key={r} onClick={() => { setRole(r); setErrors({}); }}
                style={{ flex:1, padding:"10px", borderRadius:8, fontSize:14,
                         fontWeight:600, transition:"all .2s", border:"none",
                         background:role === r ? "var(--gold)" : "transparent",
                         color:role === r ? "#0B0E17" : "var(--muted)",
                         cursor:"pointer", fontFamily:"inherit" }}>
                {label}
              </button>
            ))}
          </div>
        )}

        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

          {/* ── Common fields ─────────────────────────────────────────────── */}
          {mode === "register" && (
            <Field label="Full Name" error={errors.name}>
              <input className="inp" placeholder="Jane Smith"
                value={f.name} onChange={e => set("name", e.target.value)} />
            </Field>
          )}

          <Field label="Email Address" error={errors.email}>
            <input className="inp" type="email" placeholder="you@example.com"
              value={f.email} onChange={e => set("email", e.target.value)} />
          </Field>

          <Field label="Password" error={errors.password}>
            <input className="inp" type="password"
              placeholder={mode === "register" ? "Min. 8 characters" : "Your password"}
              value={f.password} onChange={e => set("password", e.target.value)} />
          </Field>

          {mode === "register" && (
            <Field label="Phone (optional)">
              <input className="inp" placeholder="+1 555 000 0000"
                value={f.phone} onChange={e => set("phone", e.target.value)} />
            </Field>
          )}

          {/* ── Tutor-only fields ──────────────────────────────────────────── */}
          {isTutor && (
            <>
              <div style={{ height:1, background:"var(--bd)", margin:"2px 0" }} />
              <p style={{ fontSize:12, color:"var(--muted)",
                          textTransform:"uppercase", letterSpacing:.7, fontWeight:700 }}>
                Teaching Details
              </p>

              {/* Subjects */}
              <Field label="Subjects you teach" error={errors.subjects}>
                <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                  {SUBJECTS.map(s => (
                    <button key={s} type="button" onClick={() => toggleSubj(s)} style={{
                      padding:"6px 14px", borderRadius:20, fontSize:13,
                      fontWeight:500, transition:"all .15s", cursor:"pointer",
                      fontFamily:"inherit", border:"none",
                      background: f.subjects.includes(s) ? "var(--gold)"  : "var(--s2)",
                      color:      f.subjects.includes(s) ? "#0B0E17"      : "var(--muted)",
                      outline: f.subjects.includes(s)
                        ? "2px solid var(--gold)"
                        : "1px solid var(--bd)",
                    }}>{s}</button>
                  ))}
                </div>
              </Field>

              {/* Expertise + Experience + Rate */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:14 }}>
                <Field label="Expertise Level" error={errors.expertise}>
                  <select className="inp" value={f.expertise}
                    onChange={e => set("expertise", e.target.value)}>
                    <option value="">Select…</option>
                    {EXPERTISE.map(x => <option key={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="Experience (yrs)" error={errors.experience}>
                  <input className="inp" type="number" min="0" placeholder="e.g. 5"
                    value={f.experience} onChange={e => set("experience", e.target.value)} />
                </Field>
                <Field label="Hourly Rate ($)" error={errors.hourlyRate}>
                  <input className="inp" type="number" min="1" placeholder="e.g. 75"
                    value={f.hourlyRate} onChange={e => set("hourlyRate", e.target.value)} />
                </Field>
              </div>

              {/* Bio */}
              <Field label="Bio" hint="Tell students about your background and teaching style (optional)">
                <textarea className="inp" rows={3}
                  placeholder="I'm a passionate educator with…"
                  value={f.bio} onChange={e => set("bio", e.target.value)} />
              </Field>

              {/* Meeting link */}
              <Field label="Lesson Meeting Link"
                error={errors.meetingLink}
                hint="Students will receive this link automatically when they book a session. You can update it any time in your dashboard.">
                <input className="inp" type="url"
                  placeholder={linkPlaceholder}
                  value={f.meetingLink} onChange={e => set("meetingLink", e.target.value)} />
              </Field>

              {/* Schedule notice */}
              <div style={{
                background:"var(--gold-d)", border:"1px solid rgba(212,168,75,.3)",
                borderRadius:10, padding:"14px 18px",
                display:"flex", gap:12, alignItems:"flex-start",
              }}>
                <span style={{ fontSize:20, flexShrink:0 }}>📅</span>
                <div>
                  <p style={{ fontWeight:600, fontSize:14, color:"var(--gold)",
                               marginBottom:4 }}>
                    Set your schedule after registration
                  </p>
                  <p style={{ fontSize:13, color:"var(--muted)", lineHeight:1.6 }}>
                    Once your account is created, go to <strong style={{ color:"var(--txt)" }}>
                    Dashboard → Schedule</strong> to open your weekly availability slots.
                    This keeps registration quick and lets you configure your calendar
                    at your own pace.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* ── Submit ────────────────────────────────────────────────────── */}
          <button className="btn-g"
            style={{ marginTop:4, width:"100%", padding:"14px", fontSize:16 }}
            onClick={submit}>
            {mode === "login" ? "Sign In" : "Create Account →"}
          </button>

          {/* Toggle mode */}
          <p style={{ textAlign:"center", color:"var(--muted)", fontSize:14 }}>
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setErrors({}); }}
              style={{ background:"none", color:"var(--gold)", fontSize:14,
                       fontWeight:600, cursor:"pointer", border:"none",
                       fontFamily:"inherit" }}>
              {mode === "login" ? "Sign up free" : "Sign in"}
            </button>
          </p>

          {/* Demo hint */}
          {mode === "login" && (
            <div style={{ textAlign:"center", padding:"14px 18px",
                          background:"var(--s2)", borderRadius:10,
                          fontSize:13, color:"var(--muted)", lineHeight:1.75 }}>
              <strong style={{ color:"var(--txt)", display:"block", marginBottom:4 }}>
                Demo accounts
              </strong>
              eleanor@tutora.com / pass <span style={{ color:"var(--bd2)" }}>·</span> tutor<br />
              Register as a student to book sessions
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
