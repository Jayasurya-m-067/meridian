import assert from 'node:assert/strict';

const RealDate = globalThis.Date;
const fixedNow = new RealDate(2027, 3, 15, 12, 0, 0);

class FixedDate extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [fixedNow.getTime()]));
  }

  static now() {
    return fixedNow.getTime();
  }
}

globalThis.Date = FixedDate;

try {
  const { getAllDailyLog, getHeatmap84, getNotes, getWeeklyTrend, todayISO } =
    await import('../assets/js/store.js');
  assert.equal(getNotes().length, 0, 'a new account must not inherit demo notes');
  getNotes().push({ id: 'private-note' });
  assert.equal(getNotes().length, 1, 'existing account notes must be preserved');
  getAllDailyLog()[todayISO()] = 7200;

  const heatmap = getHeatmap84();
  const trend = getWeeklyTrend();
  assert.equal(heatmap.length, 84);
  assert.equal(heatmap.at(-1).date, todayISO(), 'the final heatmap date must be today');
  assert.equal(heatmap.at(-1).level, 4, 'the final heatmap day level must reflect today');
  assert.equal(trend.length, 6);
  assert.equal(trend.at(-1).study, 2, 'the final trend week must include this week');
} finally {
  globalThis.Date = RealDate;
}

console.log('Rolling heatmap and weekly trend windows passed.');
