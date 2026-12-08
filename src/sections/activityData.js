const dayFormat = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' });

export function calendarDate(date) {
  const parts = Object.fromEntries(dayFormat.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function recentDays() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Array.from({ length: 365 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 364 + index);
    return date;
  });
}

export function recentMonths() {
  const now = new Date();
  return ['recent', 'all', ...Array.from({ length: 12 }, (_, index) => monthFormat.format(new Date(now.getFullYear(), now.getMonth() - index, 1)))];
}

export function activityWeeks(counts, filter) {
  if (!counts || !Object.keys(counts).length) return [];
  const year = recentDays();
  const dates = filter === 'recent' ? year.slice(-90) : year.filter((date) => filter === 'all' || monthFormat.format(date) === filter);
  if (!dates.length) return [];
  const days = [
    ...Array.from({ length: dates[0].getDay() }, (_, index) => ({ date: `pad-${index}`, empty: true, count: 0 })),
    ...dates.map((date) => {
      const day = calendarDate(date);
      return { date: day, month: date.getMonth(), count: counts[day] ?? 0 };
    }),
  ];
  return Array.from({ length: Math.ceil(days.length / 7) }, (_, index) => days.slice(index * 7, index * 7 + 7));
}

export function graphMetrics(weeks, label) {
  const days = weeks.flat().filter((day) => !day.empty);
  return [
    { label, value: days.reduce((total, { count }) => total + count, 0) },
    { label: 'Active days', value: days.filter(({ count }) => count > 0).length },
    { label: 'Best day', value: days.reduce((best, { count }) => Math.max(best, count), 0) },
  ];
}

export function activityLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

export function readCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}
