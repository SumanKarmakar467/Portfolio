import React, { useEffect, useMemo, useRef, useState } from 'react';
import ActivityReport from '../components/ActivityCalendar';
import SectionHeading from '../components/SectionHeading';

const GITHUB_USERNAME = 'SumanKarmakar467';

function groupWeeksFromContributions(contributions = []) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364);

  const sorted = [...contributions]
    .filter((day) => day?.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const past = sorted.filter((day) => {
    const d = new Date(`${day.date}T00:00:00`);
    return d >= start && d <= today;
  });

  const cells = past.map((day) => {
    const d = new Date(`${day.date}T00:00:00`);
    return { date: day.date, count: day.count || 0, month: d.getMonth(), weekday: d.getDay() };
  });

  if (cells.length === 0) return [];

  const first = new Date(`${cells[0].date}T00:00:00`);
  const prepend = first.getDay();
  const padded = [
    ...Array.from({ length: prepend }, (_, i) => ({
      date: `pad-${i}`,
      count: 0,
      month: first.getMonth(),
      weekday: i,
      empty: true,
    })),
    ...cells,
  ];

  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
  return weeks;
}

function getRollingYearTotal(contributions = []) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364);

  return [...contributions]
    .filter((day) => day?.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .filter((day) => {
      const d = new Date(`${day.date}T00:00:00`);
      return d >= start && d <= today;
    })
    .reduce((sum, day) => sum + (day.count || 0), 0);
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

function githubActivityLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 6) return 2;
  if (count <= 12) return 3;
  return 4;
}

export default function GitHubStats({ motionPaused }) {
  const [profile, setProfile] = useState({ publicRepos: null, followers: null, following: null });
  const [totalContributions, setTotalContributions] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [reposList, setReposList] = useState([]);
  const [followersList, setFollowersList] = useState([]);
  const [followingList, setFollowingList] = useState([]);
  const [monthFilter, setMonthFilter] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);

  const previewLoadedRef = useRef({ repos: false, followers: false, following: false });

  useEffect(() => {
    let isMounted = true;

    const CACHE_KEY = 'githubStatsCache';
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
    if (cached) {
      setProfile(cached.profile);
      setContributions(cached.contributions);
      setTotalContributions(getRollingYearTotal(cached.contributions) || 0);
      setLastUpdated(new Date(cached.savedAt));
      setLoading(false);
    }

    const fetchAll = () => {
      const options = { cache: 'no-store' };
      const profileRequest = fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, options).then((res) => res.json());
      const contributionsRequest = fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`, options).then((res) =>
        res.json(),
      );

      Promise.allSettled([profileRequest, contributionsRequest])
        .then(([profileResult, contributionsResult]) => {
          if (!isMounted) return;

          let nextProfile = null;
          let nextContributions = null;

          if (profileResult.status === 'fulfilled' && !profileResult.value?.message) {
            nextProfile = {
              publicRepos: profileResult.value?.public_repos ?? null,
              followers: profileResult.value?.followers ?? null,
              following: profileResult.value?.following ?? null,
            };
            setProfile(nextProfile);
          }

          if (contributionsResult.status === 'fulfilled') {
            const daily = contributionsResult.value?.contributions || [];
            nextContributions = daily;
            setContributions(daily);
            setTotalContributions(getRollingYearTotal(daily) || 0);
          }

          setLastUpdated(new Date());

          if (nextProfile && nextContributions) {
            writeCache({ profile: nextProfile, contributions: nextContributions });
          }
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    };

    fetchAll();
    const intervalId = window.setInterval(fetchAll, 10 * 60 * 1000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const loadPreview = (key) => {
    if (previewLoadedRef.current[key]) return;
    previewLoadedRef.current[key] = true;

    const endpoints = {
      repos: `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`,
      followers: `https://api.github.com/users/${GITHUB_USERNAME}/followers?per_page=12`,
      following: `https://api.github.com/users/${GITHUB_USERNAME}/following?per_page=12`,
    };
    const setters = { repos: setReposList, followers: setFollowersList, following: setFollowingList };

    fetch(endpoints[key], { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setters[key](data);
      })
      .catch(() => {
        previewLoadedRef.current[key] = false;
      });
  };

  const monthOptions = useMemo(() => ['all', ...getLast12Months()], []);

  const filteredContributions = useMemo(() => {
    if (monthFilter === 'all') return contributions;
    return contributions.filter((d) => {
      const key = new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
      return key === monthFilter;
    });
  }, [contributions, monthFilter]);

  const weeks = useMemo(() => groupWeeksFromContributions(filteredContributions), [filteredContributions]);
  const graphStats = useMemo(() => {
    const cells = weeks.flat().filter((day) => !day.empty);
    const committed = cells.reduce((sum, day) => sum + day.count, 0);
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
    return { committed, activeDays, bestDay, maxStreak };
  }, [weeks]);
  const statItems = [
    { label: 'Last Year Contributions', value: totalContributions ?? '--' },
    {
      label: 'Public Repositories',
      value: profile.publicRepos ?? '--',
      key: 'repos',
      href: `https://github.com/${GITHUB_USERNAME}?tab=repositories`,
    },
    {
      label: 'Followers',
      value: profile.followers ?? '--',
      key: 'followers',
      href: `https://github.com/${GITHUB_USERNAME}?tab=followers`,
    },
    {
      label: 'Following',
      value: profile.following ?? '--',
      key: 'following',
      href: `https://github.com/${GITHUB_USERNAME}?tab=following`,
    },
  ];

  return (
    <section className="section showcase-section activity-section" aria-labelledby="github-heading">
      <div className="container">
        <SectionHeading
          id="github-heading"
          label="Development activity"
          title="GitHub contributions."
          action={
            <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer" className="showcase-button">
              GitHub profile <span aria-hidden="true">&#8599;</span>
            </a>
          }
        />

        <div className="activity-overview" aria-label="GitHub statistics">
          {statItems.map((item) => {
            const preview = item.key === 'repos'
              ? reposList.map((repo) => ({ id: repo.id, avatar: repo.owner?.avatar_url, name: repo.name, stars: repo.stargazers_count }))
              : (item.key === 'followers' ? followersList : followingList).map((user) => ({ id: user.id, avatar: user.avatar_url, name: user.login }));
            return (
              <a
                key={item.label}
                href={item.href || `https://github.com/${GITHUB_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => item.key && loadPreview(item.key)}
                onFocus={() => item.key && loadPreview(item.key)}
                className="activity-stat"
              >
                <span className="activity-stat-label">{item.label}</span>
                <strong className="activity-stat-value">{item.value}</strong>
                {item.key && preview.length > 0 && (
                  <div className="activity-stat-preview">
                    {preview.slice(0, 6).map((entry) => (
                      <span key={entry.id} className="activity-preview-item">
                        {entry.avatar && <img src={entry.avatar} alt="" loading="lazy" />}
                        <span className="truncate">{entry.name}</span>
                        {entry.stars !== undefined && <span className="activity-preview-meta">{entry.stars} stars</span>}
                      </span>
                    ))}
                  </div>
                )}
              </a>
            );
          })}
        </div>

        <ActivityReport
          motionPaused={motionPaused}
          title="Contribution calendar"
          activityName="contributions"
          weeks={weeks}
          getLevel={githubActivityLevel}
          months={monthOptions}
          monthFilter={monthFilter}
          onMonthChange={setMonthFilter}
          loading={loading}
          available={contributions.length > 0}
          lastUpdated={lastUpdated}
          metrics={[
            { label: 'Contributions', value: graphStats.committed },
            { label: 'Active days', value: graphStats.activeDays },
            { label: 'Best day', value: graphStats.bestDay },
            { label: 'Longest streak', value: graphStats.maxStreak },
          ]}
        />
      </div>
    </section>
  );
}
