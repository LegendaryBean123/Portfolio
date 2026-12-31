// The model behind the "delay one plane" simulator. The carry-over rule is the one the project
// itself uses (DECISIONS.md, D6.5): inherited = max(0, previous arrival delay - slack).
// The schedule is invented for illustration: one plane, five identical flights.
// Plain functions, so the page can render the starting state at build time and the browser can
// reuse the same maths when a slider moves.

export const FLIGHTS = 5;
const FLIGHT_MINUTES = 90;
/** Shortest time the plane can spend at the gate. Slack is scheduled time beyond this. */
const MIN_TURN = 40;

export const MAX_DELAY = 180;
export const MAX_SLACK = 60;
export const START = { delay: 90, slack: 20 };

/** The longest day the sliders can produce, so the time axis never has to rescale. */
const DAY =
  FLIGHTS * FLIGHT_MINUTES +
  (FLIGHTS - 1) * MIN_TURN +
  Math.max((FLIGHTS - 1) * MAX_SLACK, MAX_DELAY);

const percent = (minutes: number) => `${(minutes / DAY) * 100}%`;

export const barWidth = percent(FLIGHT_MINUTES);

export function simulate(delay: number, slack: number) {
  const flights = [];
  let late = delay;
  for (let i = 0; i < FLIGHTS; i++) {
    // No time is made up in the air, so a flight arrives as late as it left.
    if (i > 0) late = Math.max(0, late - slack);
    const scheduled = i * (FLIGHT_MINUTES + MIN_TURN + slack);
    flights.push({
      late,
      label: late > 0 ? `${late} min late` : 'on time',
      scheduledLeft: percent(scheduled),
      actualLeft: percent(scheduled + late),
    });
  }

  const inherited = flights.slice(1).reduce((sum, f) => sum + f.late, 0);
  const lateAfterFirst = flights.slice(1).filter((f) => f.late > 0).length;
  let summary: string;
  if (delay === 0) summary = 'No delay, so the whole day runs on time.';
  else if (inherited === 0)
    summary = `The first turnaround absorbs all ${delay} minutes. No later flight is late.`;
  else {
    const share = Math.round((inherited / (delay + inherited)) * 100);
    const flightsLate = lateAfterFirst === 1 ? '1 later flight' : `${lateAfterFirst} later flights`;
    summary = `One ${delay}-minute delay made ${flightsLate} late and added ${inherited} more delay minutes. ${share}% of this plane's delay was inherited.`;
  }
  return { flights, summary };
}
