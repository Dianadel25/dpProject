import { useState } from 'react';
import { calcRating, initials } from '../utils';
import { Stars } from './Stars';

export function TCard({ tutor, reviews, onSelect }) {
  const tutorId = tutor._id || tutor.id;
  const { avg, count } = calcRating(reviews, tutorId);
  const open = tutor.slots?.filter(s => s.available && !s.bookedBy).length || 0;
  const [hov, setHov] = useState(false);
  return (
    <div className="card" onClick={onSelect} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ padding:26,cursor:"pointer",transition:"all .25s",borderColor:hov?"var(--gold)":"var(--bd)",transform:hov?"translateY(-3px)":"none",boxShadow:hov?"0 12px 40px rgba(0,0,0,.4)":"none" }}>
      <div style={{ display:"flex",gap:14,alignItems:"flex-start",marginBottom:16 }}>
        <div style={{ width:52,height:52,borderRadius:"50%",background:tutor.avatarColor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,fontWeight:700,color:"#fff",flexShrink:0 }}>{initials(tutor.name)}</div>
        <div>
          <div className="sf" style={{ fontSize:20,fontWeight:700 }}>{tutor.name}</div>
          <div style={{ display:"flex",alignItems:"center",gap:7,marginTop:3 }}>
            <Stars rating={avg} />
            <span style={{ fontSize:12,color:"var(--muted)" }}>{avg>0?`${avg} (${count})`:"No reviews"}</span>
          </div>
        </div>
      </div>
      <div style={{ display:"flex",flexWrap:"wrap",gap:6,marginBottom:12 }}>
        {tutor.subjects.map(s => <span key={s} className="tag">{s}</span>)}
        <span className="taga">{tutor.expertise}</span>
      </div>
      <p style={{ fontSize:13,color:"var(--muted)",lineHeight:1.65,marginBottom:16,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical" }}>{tutor.bio}</p>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--bd)" }}>
        <div><span className="sf" style={{ fontSize:24,fontWeight:700,color:"var(--gold)" }}>${tutor.hourlyRate}</span><span style={{ color:"var(--muted)",fontSize:13 }}>/hr</span></div>
        <span style={{ fontSize:12,padding:"4px 10px",borderRadius:20,color:open>0?"var(--grn)":"var(--red)",background:open>0?"rgba(76,175,125,.1)":"rgba(224,82,82,.1)" }}>{open>0?`${open} slots open`:"Fully booked"}</span>
      </div>
    </div>
  );
}

export function TListCard({ tutor, reviews, onSelect }) {
  const tutorId = tutor._id || tutor.id;
  const { avg, count } = calcRating(reviews, tutorId);
  const open = tutor.slots?.filter(s => s.available && !s.bookedBy).length || 0;
  const [hov, setHov] = useState(false);
  return (
    <div className="card fup" onClick={onSelect} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ padding:28,cursor:"pointer",transition:"all .25s",display:"grid",gridTemplateColumns:"auto 1fr auto",gap:24,alignItems:"center",borderColor:hov?"var(--gold)":"var(--bd)",boxShadow:hov?"0 8px 32px rgba(0,0,0,.35)":"none" }}>
      <div style={{ width:64,height:64,borderRadius:"50%",background:tutor.avatarColor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:700,color:"#fff" }}>{initials(tutor.name)}</div>
      <div>
        <div style={{ display:"flex",alignItems:"baseline",gap:10,marginBottom:6,flexWrap:"wrap" }}>
          <span className="sf" style={{ fontSize:23,fontWeight:700 }}>{tutor.name}</span>
          <span className="taga" style={{ fontSize:11 }}>{tutor.expertise}</span>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10,flexWrap:"wrap" }}>
          <Stars rating={avg} />
          <span style={{ fontSize:13,color:"var(--muted)" }}>{avg>0?`${avg} · ${count} reviews`:"No reviews"}</span>
          <span style={{ color:"var(--bd2)" }}>·</span>
          <span style={{ fontSize:13,color:"var(--muted)" }}>{tutor.experience}yr exp</span>
        </div>
        <div style={{ display:"flex",flexWrap:"wrap",gap:6,marginBottom:10 }}>
          {tutor.subjects.map(s => <span key={s} className="tag">{s}</span>)}
        </div>
        <p style={{ fontSize:13,color:"var(--muted)",lineHeight:1.65,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical" }}>{tutor.bio}</p>
      </div>
      <div style={{ textAlign:"right",minWidth:130 }}>
        <div className="sf" style={{ fontSize:30,fontWeight:700,color:"var(--gold)",marginBottom:4 }}>${tutor.hourlyRate}<span style={{ fontSize:14,color:"var(--muted)",fontFamily:"Outfit" }}>/hr</span></div>
        <div style={{ fontSize:12,marginBottom:16,color:open>0?"var(--grn)":"var(--red)" }}>{open>0?`${open} slots open`:"Fully booked"}</div>
        <button className="btn-g" style={{ padding:"10px 22px",fontSize:14 }} onClick={e => { e.stopPropagation(); onSelect(); }}>View Profile</button>
      </div>
    </div>
  );
}
