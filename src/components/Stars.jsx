import { useState } from 'react';

export function Stars({ rating, size = 14, interactive = false, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <span style={{ display:"inline-flex", gap:2 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i}
          style={{ fontSize:size, cursor:interactive?"pointer":"default", transition:"color .15s",
            color: i <= (interactive ? (hover || rating) : Math.round(rating)) ? "#D4A84B" : "#2C3555" }}
          onMouseEnter={() => interactive && setHover(i)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate?.(i)}
        >★</span>
      ))}
    </span>
  );
}
