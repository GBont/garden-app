import { bloomStatus, barSegments, yearPosition, describeBloom, slotOf, slotOfDate, firstStart } from '../bloom.js';

const day = (month, date, year = 2027) => new Date(year, month - 1, date);
const state = (ranges, date) => bloomStatus(ranges, date).state;
const summer = [{ start: '05-late', end: '07-mid' }];
const winter = [{ start: '12-mid', end: '02-early' }];
const twice = [{ start: '05', end: '06' }, { start: '09', end: '09' }];

const cases = [
  ['day before a range starts', () => state(summer, day(5, 20)), 'next'],
  ['first day of a range', () => state(summer, day(5, 21)), 'now'],
  ['last day of a range', () => state(summer, day(7, 20)), 'now'],
  ['day after a range ends', () => state(summer, day(7, 21)), 'finished'],
  ['outside both windows', () => state(summer, day(11, 1)), 'later'],
  ['month only: first day', () => state([{ start: '05', end: '05' }], day(5, 1)), 'now'],
  ['month only: 31st', () => state([{ start: '05', end: '05' }], day(5, 31)), 'now'],
  ['month only: next day', () => state([{ start: '05', end: '05' }], day(6, 1)), 'finished'],
  ['across New Year: 31 December', () => state(winter, day(12, 31)), 'now'],
  ['across New Year: 1 January', () => state(winter, day(1, 1)), 'now'],
  ['across New Year: after the end', () => state(winter, day(2, 11)), 'finished'],
  ['coming next across New Year', () => state([{ start: '01', end: '02' }], day(12, 25)), 'next'],
  ['two periods: first', () => state(twice, day(6, 30)), 'now'],
  ['two periods: second', () => state(twice, day(9, 1)), 'now'],
  ['two periods: gap, just finished', () => state(twice, day(7, 5)), 'finished'],
  ['two periods: next wins over finished', () => state(twice, day(8, 1)), 'next'],
  ['whole year', () => state([{ start: '01', end: '12' }], day(8, 15)), 'now'],
  ['unknown bloom', () => state(null, day(6, 1)), 'unknown'],
  ['does not flower', () => state([], day(6, 1)), 'none'],
  ['describe does not flower', () => describeBloom([]), 'Bloeit niet'],
  ['leap day', () => state([{ start: '02-late', end: '02-late' }], day(2, 29, 2028)), 'now'],
  ['leap day slot', () => slotOfDate(day(2, 29, 2028)), 5],
  ['slots until next start', () => bloomStatus(summer, day(5, 1)).slotsUntil, 2],
  ['one bar piece inside a year', () => barSegments(summer).length, 1],
  ['two bar pieces across New Year', () => barSegments(winter).length, 2],
  ['whole-year bar is full width', () => barSegments([{ start: '01', end: '12' }])[0].width, 100],
  ['no bar when unknown', () => barSegments(null).length, 0],
  ['today line sits inside the bar on the first day', () => {
    const [bar] = barSegments(summer);
    return yearPosition(day(5, 21)) >= bar.left;
  }, true],
  ['today line sits inside the bar on the last day', () => {
    const [bar] = barSegments(summer);
    return yearPosition(day(7, 20)) <= bar.left + bar.width;
  }, true],
  ['31 December stays on the chart', () => yearPosition(day(12, 31)) < 100, true],
  ['describe a range', () => describeBloom(summer), 'Eind mei tot en met half juli'],
  ['describe a single month', () => describeBloom([{ start: '05', end: '05' }]), 'Mei'],
  ['describe two periods', () => describeBloom(twice), 'Mei tot en met juni, en september'],
  ['describe unknown', () => describeBloom(null), 'Niet bekend'],
  ['unknown sorts last', () => firstStart(null), Infinity],
  ['bad date is refused', () => { try { slotOf('13-late'); return 'accepted'; } catch { return 'refused'; } }, 'refused'],
];

let failed = 0;
for (const [name, run, expected] of cases) {
  let actual;
  try { actual = run(); } catch (error) { actual = `error: ${error.message}`; }
  const ok = Object.is(actual, expected);
  if (!ok) failed += 1;
  const item = document.createElement('li');
  item.textContent = ok ? `Pass: ${name}` : `FAIL: ${name}. Expected ${expected}, got ${actual}`;
  document.getElementById('results').append(item);
}
document.getElementById('summary').textContent = `${cases.length - failed} passed, ${failed} failed`;
