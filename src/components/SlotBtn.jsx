import { useState } from 'react';

export function SlotBtn({ slot, onSelect }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onSelect} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background:hov?"var(--gold-d)":"var(--s2)",border:`1px solid ${hov?"var(--gold)":"var(--bd)"}`,borderRadius:8,padding:"11px 16px",textAlign:"center",fontSize:15,fontWeight:500,color:hov?"var(--gold)":"var(--txt)",transition:"all .2s" }}>
      {slot.time} ({slot.duration}min)
    </button>
  );
}
