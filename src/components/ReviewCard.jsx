export function ReviewCard({ review }) {
  return (
    <div className="card fup" style={{ padding:24 }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
        <div style={{ display:"flex",alignItems:"center",gap:12 }}>
          <div style={{ width:38,height:38,borderRadius:"50%",background:"var(--acc)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700 }}>{review.studentName[0]}</div>
          <div>
            <div style={{ fontWeight:600,fontSize:15 }}>{review.studentName}</div>
            <div style={{ fontSize:12,color:"var(--muted)" }}>{review.date}</div>
          </div>
        </div>
        <div style={{ color:"var(--gold)",fontSize:18,fontWeight:700 }}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div>
      </div>
      <p style={{ color:"var(--muted)",lineHeight:1.7,fontSize:14 }}>{review.comment}</p>
    </div>
  );
}
