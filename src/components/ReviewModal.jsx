import { useState } from 'react';
import { Stars } from './Stars';

export function ReviewModal({ booking, onSubmit, onClose }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const labels = ["","Poor","Fair","Good","Great","Excellent!"];

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.78)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20,animation:"fin .2s ease" }}>
      <div className="card fup" style={{ padding:38,maxWidth:480,width:"100%" }}>
        <h3 className="sf" style={{ fontSize:32,fontWeight:700,marginBottom:6 }}>Leave a Review</h3>
        <p style={{ color:"var(--muted)",marginBottom:28 }}>How was your session with <strong style={{ color:"var(--txt)" }}>{booking.tutorName}</strong>?</p>
        <div style={{ textAlign:"center",marginBottom:24 }}>
          <Stars rating={rating} size={42} interactive onRate={setRating} />
          <p style={{ color:"var(--muted)",fontSize:14,marginTop:10,minHeight:20 }}>{labels[rating]}</p>
        </div>
        <textarea className="inp" placeholder="Share your experience to help other students choose…" value={comment} onChange={e => setComment(e.target.value)} style={{ marginBottom:24,minHeight:120 }} />
        <div style={{ display:"flex",gap:12 }}>
          <button className="btn-o" style={{ flex:1 }} onClick={onClose}>Cancel</button>
          <button onClick={() => rating>0 && onSubmit(booking, rating, comment)}
            style={{ flex:2,background:rating>0?"linear-gradient(135deg,#D4A84B,#B8922F)":"var(--bd)",color:rating>0?"#0B0E17":"var(--muted)",padding:"12px 26px",borderRadius:8,fontWeight:600,fontSize:15,cursor:rating>0?"pointer":"not-allowed",border:"none",transition:"all .2s" }}>
            Submit Review
          </button>
        </div>
      </div>
    </div>
  );
}
