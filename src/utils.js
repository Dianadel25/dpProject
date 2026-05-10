export function makeSlots(tid, avail = {}) {
  return ["Mon","Tue","Wed","Thu","Fri","Sat"].flatMap(d =>
    ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"].map(t => ({
      id: `${tid}|${d}|${t}`,
      day: d,
      time: t,
      available: !!(avail[d]?.includes(t)),
      bookedBy: null,
    }))
  );
}

export function initials(name) {
  return name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
}

export function calcRating(reviews, tutorId) {
  const rs = reviews.filter(r => r.tutorId === tutorId);
  if (!rs.length) return { avg: 0, count: 0 };
  return { avg: +(rs.reduce((s, r) => s + r.rating, 0) / rs.length).toFixed(1), count: rs.length };
}

export function clamp(min, max) {
  return `clamp(${min}px, 7vw, ${max}px)`;
}
