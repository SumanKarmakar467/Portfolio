import React from 'react';
import EngineeringPanel from '../components/EngineeringPanel';
import useEngineeringActivity, { activityJson } from '../hooks/useEngineeringActivity';
import { readCount } from './activityData';

const username = 'suman2k04';
const urls = [
  `https://leetcode-api-faisalshohag.vercel.app/${username}`,
  `https://alfa-leetcode-api.onrender.com/${username}/solved`,
];

function submissionDays(raw) {
  try {
    const entries = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return null;
    return Object.fromEntries(Object.entries(entries).flatMap(([seconds, value]) => {
      const date = new Date(Number(seconds) * 1000);
      return Number.isFinite(date.valueOf()) && readCount(value) !== null ? [[date.toISOString().slice(0, 10), value]] : [];
    }));
  } catch {
    return null;
  }
}

async function loadLeetCode(signal) {
  for (const url of urls) {
    try {
      const data = await activityJson(url, signal);
      const total = readCount(data?.totalSolved ?? data?.solvedProblem);
      if (total === null) continue;
      const counts = submissionDays(data.submissionCalendar);
      return {
        counts,
        totals: [total, readCount(data.easySolved), readCount(data.mediumSolved), readCount(data.hardSolved)],
        partial: counts === null,
      };
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  throw new Error('LeetCode is unavailable');
}

export default function LeetCodeStats({ motionPaused }) {
  const working = useEngineeringActivity('lunar-leetcode-v2', loadLeetCode);
  const data = working.data;
  return <EngineeringPanel id="leetcode" title="LeetCode" username={username} profileUrl={`https://leetcode.com/u/${username}/`}
    numbers={['Solved', 'Easy', 'Medium', 'Hard'].map((label, index) => [label, data?.totals[index]])}
    counts={data?.counts} metricLabel="Submissions" activityName="submissions" working={working} motionPaused={motionPaused} />;
}
