/* src/demos/heatmap-01/data/activity.js */

const DAY_MS = 24 * 60 * 60 * 1000;

const start = new Date("2025-12-05T12:00:00Z");

const activity = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(start.getTime() + index * DAY_MS);

  const weekday = date.getUTCDay();
  const month = date.getUTCMonth();

  const wave = Math.sin(index * 0.18) * 2.2;
  const seasonal = Math.sin(index * 0.045) * 2;

  const weekend = weekday === 0 || weekday === 6;
  const quietPeriod = (index >= 48 && index <= 59) || (index >= 178 && index <= 185) || (index >= 290 && index <= 297);

  let value = Math.max(0, Math.round(3.5 + wave + seasonal + (weekend ? -2 : 1)));

  if (quietPeriod) value = 0;

  if (index % 37 === 0) value += 12;
  if (index % 83 === 0) value += 8;

  // A few stronger activity periods.
  if (index >= 100 && index <= 115) value += 3;
  if (index >= 220 && index <= 235) value += 4;

  // Small variation across months.
  if (month === 0 || month === 11) {
    value = Math.max(0, value - 1);
  }

  return {
    label: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
    value,
  };
});

export default activity;
