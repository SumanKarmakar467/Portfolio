import React from 'react';
import EngineeringPanel from '../components/EngineeringPanel';
import useEngineeringActivity, { activityJson } from '../hooks/useEngineeringActivity';
import { calendarDate, readCount, recentDays } from './activityData';

const username = 'SumanKarmakar467';

async function loadGitHub(signal) {
  const [profile, calendar] = await Promise.allSettled([
    activityJson(`https://api.github.com/users/${username}`, signal),
    activityJson(`https://github-contributions-api.jogruber.de/v4/${username}`, signal),
  ]);
  const info = profile.status === 'fulfilled' && profile.value?.login ? profile.value : null;
  const rows = calendar.status === 'fulfilled' && Array.isArray(calendar.value?.contributions) ? calendar.value.contributions : null;
  if (!info && !rows) throw new Error('GitHub is unavailable');
  const counts = rows && Object.fromEntries(rows.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day?.date) && readCount(day.count) !== null)
    .map(({ date, count }) => [date, count]));
  return {
    counts,
    profile: info && [readCount(info.public_repos), readCount(info.followers), readCount(info.following)],
    partial: !info || !rows,
  };
}

export default function GitHubStats({ motionPaused }) {
  const working = useEngineeringActivity('lunar-github-v2', loadGitHub);
  const { counts, profile } = working.data ?? {};
  const total = counts && recentDays().reduce((sum, day) => sum + (counts[calendarDate(day)] ?? 0), 0);
  return <EngineeringPanel id="github" title="GitHub" username={username} profileUrl={`https://github.com/${username}`}
    numbers={ [['Contributions', total], ['Repositories', profile?.[0]], ['Followers', profile?.[1]], ['Following', profile?.[2]]] }
    counts={counts} metricLabel="Contributions" activityName="contributions" working={working} motionPaused={motionPaused} />;
}
