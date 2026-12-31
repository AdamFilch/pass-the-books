const DAY = 86_400_000;

function parts(instant: Date, options: Intl.DateTimeFormatOptions) {
  const list = new Intl.DateTimeFormat('en-US', options).formatToParts(instant);
  return (type: Intl.DateTimeFormatPartTypes) => list.find((part) => part.type === type)?.value ?? '';
}

function utc(date: string, time = '00:00') {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute));
}

export function clubToday(timeZone: string, now = new Date()) {
  const part = parts(now, { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function daysUntil(dueOn: string, today: string) {
  return (utc(dueOn).getTime() - utc(today).getTime()) / DAY;
}

function dateParts(date: string, month: 'short' | 'long') {
  return parts(utc(date), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month });
}

export function shortDate(date: string) {
  const part = dateParts(date, 'short');
  return `${part('day')} ${part('month')}`;
}

export function sentenceDate(date: string) {
  const part = dateParts(date, 'long');
  return `${part('day')} ${part('month')}`;
}

export function planningDate(date: string) {
  const part = dateParts(date, 'long');
  return `${part('weekday')} ${part('day')} ${part('month')}`;
}

export function clockTime(time: string) {
  const part = parts(utc('2000-01-01', time), {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${part('hour')}:${part('minute')} ${part('dayPeriod').toLowerCase()}`;
}
