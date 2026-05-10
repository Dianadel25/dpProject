export function BookingModal({ tutor, slot, onConfirm, onClose }) {
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.78)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20,animation:"fin .2s ease" }}>
      <div className="card fup" style={{ padding:38,maxWidth:460,width:"100%" }}>
        <h3 className="sf" style={{ fontSize:32,fontWeight:700,marginBottom:6 }}>Confirm Booking</h3>
        <p style={{ color:"var(--muted)",marginBottom:28 }}>Review the details of your upcoming session.</p>
        <div style={{ background:"var(--s2)",borderRadius:12,padding:20,marginBottom:26 }}>
          {[ ["👤","Tutor",tutor.name], ["📅","Day",slot.day], ["🕐","Time",slot.time], ["💰","Rate",`$${tutor.hourlyRate}/hr`] ].map(([icon,label,val]) => (
            <div key={label} style={{ display:"flex",justifyContent:"space-between",padding:"11px 0",borderBottom:"1px solid var(--bd)" }}>
              <span style={{ color:"var(--muted)",fontSize:14 }}>{icon} {label}</span>
              <span style={{ fontWeight:600,fontSize:14 }}>{val}</span>
            </div>
          ))}
        </div>
        <div style={{ background:"rgba(76,175,125,.08)",border:"1px solid rgba(76,175,125,.25)",borderRadius:10,padding:"12px 16px",fontSize:13,color:"var(--grn)",marginBottom:22 }}>
          ✓ A confirmation notification will be sent to both parties immediately.
        </div>
        <div style={{ display:"flex",gap:12 }}>
          <button className="btn-o" style={{ flex:1 }} onClick={onClose}>Cancel</button>
          <button className="btn-g" style={{ flex:2 }} onClick={() => onConfirm(tutor, slot)}>Confirm Booking</button>
        </div>
      </div>
    </div>
  );
}
