const { execFileSync } = jest.requireActual<{
  execFileSync: (
    file: string,
    args: string[],
    options: { env: Record<string, string | undefined>; encoding: 'utf8' },
  ) => string;
}>('node:child_process');

const cases: [string, string | number][] = [
  ["clubToday('Asia/Kuala_Lumpur', new Date('2026-12-29T17:00:00Z'))", '2026-12-30'],
  ["clubToday('America/Los_Angeles', new Date('2026-12-30T05:00:00Z'))", '2026-12-29'],
  ["clubToday('Europe/London', new Date('2026-03-28T23:30:00Z'))", '2026-03-28'],
  ["clubToday('Europe/London', new Date('2026-03-29T23:30:00Z'))", '2026-03-30'],
  ["clubToday('Europe/London', new Date('2026-10-24T23:30:00Z'))", '2026-10-25'],
  ["clubToday('Europe/London', new Date('2026-10-25T23:30:00Z'))", '2026-10-25'],
  ["daysUntil('2026-03-30', '2026-03-28')", 2],
  ["daysUntil('2026-10-26', '2026-10-24')", 2],
  ["daysUntil('2027-01-02', '2026-12-30')", 3],
  ["daysUntil('2026-12-30', '2026-12-30')", 0],
  ["daysUntil('2026-12-26', '2026-12-30')", -4],
  ["shortDate('2026-12-30')", '30 Dec'],
  ["shortDate('2026-09-01')", '1 Sep'],
  ["sentenceDate('2026-12-30')", '30 December'],
  ["planningDate('2026-12-30')", 'Wednesday 30 December'],
  ["clockTime('15:00:00')", '3:00 pm'],
  ["clockTime('00:05')", '12:05 am'],
  ["clockTime('12:00')", '12:00 pm'],
];

const script = `
const { clubToday, daysUntil, shortDate, sentenceDate, planningDate, clockTime } =
  require('./src/lib/dates.ts');
console.log(JSON.stringify([
  new Date('2026-12-30T00:00:00Z').getTimezoneOffset(),
  ${cases.map(([call]) => call).join(',\n  ')},
]));
`;

test.each([
  ['Pacific/Kiritimati', -840],
  ['Europe/London', 0],
  ['Pacific/Pago_Pago', 660],
])('club dates are the same on a phone in %s', (phone, offset) => {
  const output = execFileSync(process.execPath, ['-e', script], {
    env: { ...process.env, TZ: phone },
    encoding: 'utf8',
  });

  expect(JSON.parse(output)).toEqual([offset, ...cases.map(([, expected]) => expected)]);
});
