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

// ── time formatting ───────────────────────────────────────────────────────────
// Accepts an integer hour (0-23) or a "HH:MM" string.
export function fmt12(hourOrStr) {
  if (hourOrStr === null || hourOrStr === undefined || hourOrStr === "") return "—";
  const h = typeof hourOrStr === "string"
    ? parseInt(hourOrStr.split(":")[0], 10)
    : hourOrStr;
  if (isNaN(h)) return "—";
  const n = ((h % 24) + 24) % 24;
  if (n === 0)  return "12:00 AM";
  if (n < 12)   return `${n}:00 AM`;
  if (n === 12) return "12:00 PM";
  return `${n - 12}:00 PM`;
}

// ── URL helpers ───────────────────────────────────────────────────────────────
export function isValidUrl(str) {
  try { new URL(str); return true; } catch { return false; }
}

export function detectLinkPlatform(url) {
  if (!url) return null;
  if (url.includes("meet.google")) return { name: "Google Meet",     icon: "🎥" };
  if (url.includes("zoom.us"))     return { name: "Zoom",            icon: "📹" };
  if (url.includes("teams.micro")) return { name: "Microsoft Teams", icon: "💼" };
  if (url.includes("whereby"))     return { name: "Whereby",         icon: "🔵" };
  if (url.includes("webex"))       return { name: "Webex",           icon: "🔷" };
  return { name: "Meeting Link", icon: "🔗" };
}

// ── availability helpers ──────────────────────────────────────────────────────
// Converts MongoDB availability patterns → { "Mon": [9,10,11], ... } hour map.
export function availabilityMapFromPatterns(patterns = []) {
  const map = {};
  patterns.forEach(p => {
    const day   = p.dayOfWeek;
    const start = parseInt(p.startTime.split(":")[0], 10);
    const end   = parseInt(p.endTime.split(":")[0],   10);
    for (let h = start; h < end; h++) {
      if (!map[day]) map[day] = [];
      map[day].push(h);
    }
  });
  Object.keys(map).forEach(d => {
    map[d] = [...new Set(map[d])].sort((a, b) => a - b);
  });
  return map;
}

// Normalises tutor.bookings into the shape CalendarScheduler expects.
export function toSchedulerBookings(bookings = []) {
  return bookings
    .filter(b => b.status !== "cancelled")
    .map(b => {
      const dateStr = b.date
        ? (typeof b.date === "string"
            ? b.date.split("T")[0]
            : new Date(b.date).toISOString().split("T")[0])
        : "";
      return {
        date:        dateStr,
        startHour:   parseInt((b.time || "00:00").split(":")[0], 10),
        duration:    Math.max(1, Math.round((b.duration || 60) / 60)),
        studentName: b.studentName || "",
        studentId:   b.studentId  || null,
      };
    });
}
