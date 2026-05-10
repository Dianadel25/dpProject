import { initials } from '../utils';

export function Nav({ user, onLogout, onNav }) {
  return (
    <header style={{ position:"sticky",top:0,zIndex:200,background:"rgba(11,14,23,.93)",backdropFilter:"blur(14px)",borderBottom:"1px solid var(--bd)",padding:"0 36px",height:64,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
      <button onClick={() => onNav("home")} style={{ background:"none",display:"flex",alignItems:"center",gap:10 }}>
        <span style={{ fontSize:10,color:"var(--gold)",letterSpacing:3,fontWeight:700 }}>✦</span>
        <span className="sf" style={{ fontSize:26,fontWeight:700,color:"var(--txt)" }}>Tutora</span>
      </button>
      <div style={{ display:"flex",gap:6,alignItems:"center" }}>
        <button className="btn-gh" onClick={() => onNav("browse")}>Find Tutors</button>
        {user ? (
          <>
            <button className="btn-gh" onClick={() => onNav(user.role==="tutor"?"tutor-dash":"student-dash")}>{user.role==="tutor" ? "Dashboard" : "My Bookings"}</button>
            <div style={{ width:34,height:34,borderRadius:"50%",background:user.avatarColor||"var(--acc)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#fff",border:"2px solid var(--bd2)",marginLeft:4 }}>{initials(user.name)}</div>
            <button className="btn-gh" onClick={onLogout} style={{ fontSize:13 }}>Sign Out</button>
          </>
        ) : (
          <>
            <button className="btn-gh" onClick={() => onNav("auth-login")}>Sign In</button>
            <button className="btn-g" style={{ padding:"9px 20px",fontSize:14 }} onClick={() => onNav("auth-register")}>Get Started</button>
          </>
        )}
      </div>
    </header>
  );
}
