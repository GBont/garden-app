// Bloom date logic. The year is split into 36 slots: early, mid and late for each month.
// early = days 1-10, mid = days 11-20, late = day 21 to month end.

export const SLOTS = 36;
export const NEXT_WINDOW = 4; // about 6 weeks
export const FINISHED_WINDOW = 3; // about 4 weeks

const PARTS = ['early', 'mid', 'late'];
const PART_WORDS = { early: 'begin', mid: 'half', late: 'eind' };
const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli',
  'augustus', 'september', 'oktober', 'november', 'december'];

const wrap = (n) => ((n % SLOTS) + SLOTS) % SLOTS;

// "05-late" is exact. "05" covers the whole month, so it starts early and ends late.
export function slotOf(text, isEnd) {
  const match = /^(0[1-9]|1[0-2])(?:-(early|mid|late))?$/.exec(text);
  if (!match) throw new Error(`Bad bloom date: ${text}`);
  const part = match[2] ? PARTS.indexOf(match[2]) : (isEnd ? 2 : 0);
  return (Number(match[1]) - 1) * 3 + part;
}

export function slotOfDate(date) {
  return date.getMonth() * 3 + Math.min(2, Math.floor((date.getDate() - 1) / 10));
}

const toSlots = (range) => ({
  start: slotOf(range.start, false),
  end: slotOf(range.end, true),
});

// ranges is null when unknown, and an empty list for a plant that never flowers, such as a fern.
// Returns { state, slotsUntil }. slotsUntil is the wait until the next start, or null if unknown.
export function bloomStatus(ranges, date) {
  if (!ranges) return { state: 'unknown', slotsUntil: null };
  if (ranges.length === 0) return { state: 'none', slotsUntil: null };
  const today = slotOfDate(date);
  const slots = ranges.map(toSlots);
  const slotsUntil = Math.min(...slots.map((r) => wrap(r.start - today)));
  if (slots.some((r) => wrap(today - r.start) <= wrap(r.end - r.start))) {
    return { state: 'now', slotsUntil: 0 };
  }
  if (slotsUntil <= NEXT_WINDOW) return { state: 'next', slotsUntil };
  if (Math.min(...slots.map((r) => wrap(today - r.end))) <= FINISHED_WINDOW) {
    return { state: 'finished', slotsUntil };
  }
  return { state: 'later', slotsUntil };
}

// Bar pieces as percentages of the year. A range across New Year gives two pieces.
export function barSegments(ranges) {
  const piece = (from, to) => ({
    left: (from / SLOTS) * 100,
    width: ((to - from + 1) / SLOTS) * 100,
  });
  return (ranges || []).map(toSlots).flatMap(({ start, end }) => (
    start <= end ? [piece(start, end)] : [piece(0, end), piece(start, SLOTS - 1)]
  ));
}

// Position of the today line, on the same scale as the bars.
export function yearPosition(date) {
  const part = Math.min(2, Math.floor((date.getDate() - 1) / 10));
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const partLength = part === 2 ? daysInMonth - 20 : 10;
  const within = (date.getDate() - 1 - part * 10 + 0.5) / partLength;
  return ((slotOfDate(date) + within) / SLOTS) * 100;
}

function describeEdge(text) {
  const [month, part] = text.split('-');
  return (part ? `${PART_WORDS[part]} ` : '') + MONTHS[Number(month) - 1];
}

export function describeBloom(ranges) {
  if (!ranges) return 'Niet bekend';
  if (ranges.length === 0) return 'Bloeit niet';
  const text = ranges.map(({ start, end }) => (
    start === end ? describeEdge(start) : `${describeEdge(start)} tot en met ${describeEdge(end)}`
  )).join(', en ');
  return text[0].toUpperCase() + text.slice(1);
}

export function firstStart(ranges) {
  if (!ranges || ranges.length === 0) return Infinity;
  return Math.min(...ranges.map((r) => slotOf(r.start, false)));
}
