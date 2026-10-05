// server/chat/availability.js
// "When can Nidhi start?" — always the 1st of the month AFTER next.
//   Oct 5  → Dec 1      Nov 30 → Jan 1 (next year)      Dec 1 → Feb 1
//
// Why a timezone? `new Date()` on Cloudflare runs in UTC. At 9pm on Oct 31 in
// Georgia it is already Nov 1 in UTC, which would wrongly jump the answer to
// Jan 1. So we first ask "what month is it in Nidhi's timezone?", then do the math.

export const HOME_TIMEZONE = "America/New_York"; // Duluth, GA

/** Returns { year, month } (month is 1–12) as seen on a wall clock in `timeZone`. */
function yearMonthIn(now, timeZone) {
  // Intl.DateTimeFormat is the standard way to read a date "in" another timezone.
  // formatToParts gives us structured pieces instead of a string we'd have to parse.
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "numeric" })
    .formatToParts(now);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return { year: get("year"), month: get("month") };
}

/**
 * @param {Date} [now]
 * @param {string} [timeZone]
 * @returns {{ date: Date, label: string }} label like "December 1, 2026"
 */
export function availabilityDate(now = new Date(), timeZone = HOME_TIMEZONE) {
  const { year, month } = yearMonthIn(now, timeZone);

  // Date.UTC takes a 0-based month AND rolls over automatically:
  // month index 12 → January of year+1, 13 → February of year+1.
  // So "current month (0-based) + 2" is all the math we need — no if/else for December.
  const date = new Date(Date.UTC(year, month - 1 + 2, 1));

  const label = date.toLocaleDateString("en-US", {
    timeZone: "UTC", // the Date above is midnight UTC; format it in UTC so it never shifts a day
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return { date, label };
}
