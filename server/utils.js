const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat"];
const TIMES = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"];

export function makeSlots(tid, avail = {}) {
  return DAYS.flatMap(d =>
    TIMES.map(t => ({
      id: `${tid}|${d}|${t}`,
      day: d,
      time: t,
      available: !!(avail[d]?.includes(t)),
      bookedBy: null,
    }))
  );
}
