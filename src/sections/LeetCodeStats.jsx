import React, { useEffect, useMemo, useState } from 'react';
import ActivityReport from '../components/ActivityCalendar';
import SectionHeading from '../components/SectionHeading';

const LEETCODE_USERNAME = 'suman2k04';
const LEETCODE_API_URLS = [
  `https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`,
  `https://alfa-leetcode-api.onrender.com/${LEETCODE_USERNAME}/solved`,
];

function buildWeeklyHeatmapFromUnixMap(unixMap = {}) {
  const dateCountMap = new Map();
  Object.entries(unixMap).forEach(([unix, count]) => {
    const date = new Date(Number(unix) * 1000);
    if (Number.isNaN(date.getTime())) return;
    const isoDate = date.toISOString().slice(0, 10);
    dateCountMap.set(isoDate, Number(count || 0));
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364);

  const gridStart = new Date(start);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const cells = [];
  for (let d = new Date(gridStart); d <= today; d.setDate(d.getDate() + 1)) {
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const iso = [d.getFullYear(), month, day].join('-');
    cells.push({
      date: iso,
      count: Number(dateCountMap.get(iso) || 0),
      weekday: d.getDay(),
      month: d.getMonth(),
    });
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function getLast12Months() {
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }));
  }
  return months;
}

function leetcodeActivityLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function parseCalendar(value) {
  try {
    const calendar = typeof value === 'string' ? JSON.parse(value) : value;
    return calendar && typeof calendar === 'object' && !Array.isArray(calendar) ? calendar : null;
  } catch {
    return null;
  }
}

export default function LeetCodeStats({ motionPaused }) {
  const [stats, setStats] = useState({ easySolved: null, mediumSolved: null, hardSolved: null, totalSolved: null });
  const [calendar, setCalendar] = useState(null);
  const [monthFilter, setMonthFilter] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const CACHE_KEY = 'leetcodeStatsCache';
    const CACHE_TTL_MS = 5 * 60 * 1000;

    const readCache = () => {
      try {
        const raw = window.sessionStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.savedAt || Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
        return parsed;
      } catch {
        return null;
      }
    };

    const writeCache = (data) => {
      try {
        window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, savedAt: Date.now() }));
      } catch {
        /* storage unavailable */
      }
    };

    const cached = readCache();
    let latestCalendar = parseCalendar(cached?.calendar);
    if (cached) {
      setStats(cached.stats);
      setCalendar(latestCalendar);
      setLastUpdated(new Date(cached.savedAt));
      setLoading(false);
    }

    const fetchStats = async () => {
      for (const url of LEETCODE_API_URLS) {
        try {
          const response = await fetch(url, { cache: 'no-store' });
          const data = await response.json();
          const easy = data.easySolved ?? null;
          const medium = data.mediumSolved ?? null;
          const hard = data.hardSolved ?? null;
          const total = data.totalSolved ?? data.solvedProblem ?? null;

          if (easy !== null || medium !== null || hard !== null || total !== null) {
            if (!isMounted) return;
            const nextStats = { easySolved: easy, mediumSolved: medium, hardSolved: hard, totalSolved: total };
            latestCalendar = parseCalendar(data.submissionCalendar) ?? latestCalendar;
            setStats(nextStats);
            setCalendar(latestCalendar);
            setLastUpdated(new Date());
            writeCache({ stats: nextStats, calendar: latestCalendar });
            return;
          }
        } catch {
          // Try the next LeetCode endpoint.
        }
      }
    };

    fetchStats().finally(() => {
      if (isMounted) setLoading(false);
    });
    const intervalId = window.setInterval(fetchStats, 10 * 60 * 1000);
    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const allWeeks = useMemo(() => buildWeeklyHeatmapFromUnixMap(calendar ?? undefined), [calendar]);
  const monthOptions = useMemo(() => ['all', ...getLast12Months()], []);

  const weeks = useMemo(() => {
    if (monthFilter === 'all') return allWeeks;
    const filteredDays = allWeeks
      .flat()
      .filter(
        (d) =>
          new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) === monthFilter,
      );
    const regrouped = [];
    for (let i = 0; i < filteredDays.length; i += 7) regrouped.push(filteredDays.slice(i, i + 7));
    return regrouped;
  }, [allWeeks, monthFilter]);

  const graphStats = useMemo(() => {
    const cells = weeks.flat().sort((a, b) => new Date(a.date) - new Date(b.date));
    const solved = cells.reduce((sum, day) => sum + day.count, 0);
    const activeDays = cells.filter((day) => day.count > 0).length;
    const bestDay = cells.reduce((max, day) => Math.max(max, day.count), 0);
    let streak = 0;
    let maxStreak = 0;
    cells.forEach((day) => {
      if (day.count > 0) {
        streak += 1;
        if (streak > maxStreak) maxStreak = streak;
      } else {
        streak = 0;
      }
    });
    return { solved, activeDays, bestDay, maxStreak };
  }, [weeks]);
  const displayValue = (value) => (value === null ? '--' : value);

  return (
    <section className="section showcase-section activity-section" aria-labelledby="leetcode-heading">
      <div className="container">
        <SectionHeading
          id="leetcode-heading"
          label="Problem solving"
          title="LeetCode progress."
          action={
            <a href={`https://leetcode.com/u/${LEETCODE_USERNAME}/`} target="_blank" rel="noopener noreferrer" className="showcase-button">
              LeetCode profile <span aria-hidden="true">&#8599;</span>
            </a>
          }
        />

        <dl className="activity-overview" aria-label="Problems solved by difficulty">
          {[
            { label: 'Total solved', value: stats.totalSolved },
            { label: 'Easy', value: stats.easySolved, tone: 'easy' },
            { label: 'Medium', value: stats.mediumSolved, tone: 'medium' },
            { label: 'Hard', value: stats.hardSolved, tone: 'hard' },
          ].map(({ label, value, tone }) => (
            <div className="activity-stat" key={label}>
              <dt className="activity-stat-label">{label}</dt>
              <dd className="activity-stat-value" data-tone={tone}>{displayValue(value)}</dd>
            </div>
          ))}
        </dl>

        <ActivityReport
          motionPaused={motionPaused}
          title="Submission calendar"
          activityName="submissions"
          weeks={weeks}
          getLevel={leetcodeActivityLevel}
          months={monthOptions}
          monthFilter={monthFilter}
          onMonthChange={setMonthFilter}
          loading={loading}
          available={calendar !== null}
          lastUpdated={lastUpdated}
          metrics={[
            { label: 'Submissions', value: graphStats.solved },
            { label: 'Active days', value: graphStats.activeDays },
            { label: 'Best day', value: graphStats.bestDay },
            { label: 'Longest streak', value: graphStats.maxStreak },
          ]}
        />
      </div>
    </section>
  );
}
