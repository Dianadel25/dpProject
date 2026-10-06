const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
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

// New function to generate slots for a specific date range based on recurring availability
export function generateSlotsForDateRange(tutor, startDate, endDate) {
  const slots = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dayOfWeek = DAYS[(currentDate.getDay() + 6) % 7]; // 0(Sun)→6, 1(Mon)→0, …, 6(Sat)→5

    // Find availability patterns for this day
    const availabilityPatterns = Array.isArray(tutor.availability) ? tutor.availability : [];
    const dayAvailability = availabilityPatterns.filter(a => a.dayOfWeek === dayOfWeek);

    dayAvailability.forEach(pattern => {
      const [startHour, startMin] = pattern.startTime.split(':').map(Number);
      const [endHour, endMin] = pattern.endTime.split(':').map(Number);

      let currentTime = new Date(currentDate);
      currentTime.setHours(startHour, startMin, 0, 0);

      const endTime = new Date(currentDate);
      endTime.setHours(endHour, endMin, 0, 0);

      // Generate slots within the time range
      while (currentTime < endTime) {
        const timeString = currentTime.toTimeString().slice(0, 5); // HH:MM format
        const slotDate = new Date(currentDate);
        slotDate.setHours(currentTime.getHours(), currentTime.getMinutes());

        // Single pass: find the matching booking (if any) and derive both
        // `available` and `bookedBy` from the same result — avoids a redundant
        // .some() + .find() scan of the bookings array for every slot.
        const matchedBooking = tutor.bookings.find(b =>
          b.date instanceof Date &&
          b.date.toDateString() === slotDate.toDateString() &&
          b.time === timeString &&
          b.status === 'confirmed'
        );

        slots.push({
          id: `${tutor._id}|${slotDate.toISOString().split('T')[0]}|${timeString}`,
          date: new Date(slotDate),
          time: timeString,
          duration: pattern.duration,
          available: !matchedBooking,
          bookedBy: matchedBooking?.studentName ?? null,
        });

        // Move to next slot
        currentTime.setMinutes(currentTime.getMinutes() + pattern.duration);
      }
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return slots;
}

// Helper function to get slots for the next N weeks
export function getUpcomingSlots(tutor, weeksAhead = 4) {
  const today = new Date();
  const startDate = new Date(today);
  // Start from the beginning of the current week (Monday)
  const dayOfWeek = startDate.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // To get to Monday
  startDate.setDate(today.getDate() - daysToSubtract);
  startDate.setHours(0, 0, 0, 0);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + (weeksAhead * 7));

  return generateSlotsForDateRange(tutor, startDate, endDate);
}
