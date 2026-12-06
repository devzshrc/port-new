import { useEffect, useState } from "react";
import type { GitHubActivity } from "../lib/github";
import { IconArrowUpRight } from "@tabler/icons-react";
import { HeatmapCalendar } from "./heatmap-calendar";

type State = { activity: GitHubActivity | null; failed: boolean };

/** One request per page load, shared by every component that shows GitHub numbers. */
let request: Promise<GitHubActivity> | null = null;
function loadActivity() {
  request ??= fetch("/api/github-activity").then(response => {
    if (!response.ok) throw new Error("Activity unavailable");
    return response.json() as Promise<GitHubActivity>;
  });
  request.catch(() => { request = null; });
  return request;
}

export function useGitHubActivity(): State {
  const [state, setState] = useState<State>({ activity: null, failed: false });
  useEffect(() => {
    let live = true;
    loadActivity().then(activity => live && setState({ activity, failed: false })).catch(() => live && setState({ activity: null, failed: true }));
    return () => { live = false; };
  }, []);
  return state;
}

export function summarise(activity: GitHubActivity) {
  const activeDays = activity.days.filter(day => day.level > 0).length;
  let streak = 0;
  let longestStreak = 0;
  let previous = 0;
  for (const day of [...activity.days].sort((a, b) => a.date.localeCompare(b.date))) {
    const date = Date.parse(`${day.date}T00:00:00Z`);
    streak = day.level > 0 ? (date - previous === 86_400_000 ? streak + 1 : 1) : 0;
    longestStreak = Math.max(longestStreak, streak);
    previous = date;
  }
  return { total: activity.total, activeDays, longestStreak };
}

/** The card keeps its final height while loading or failing, so nothing below it jumps when data arrives. */
export function GitHubHeatmap() {
  const { activity, failed } = useGitHubActivity();

  if (!activity) return <div className="github-activity card is-pending" aria-live="polite" aria-busy={!failed}>
    <p className="heatmap-status">{failed ? "GitHub activity is unavailable right now." : "Loading GitHub activity…"}</p>
  </div>;

  const { total, activeDays, longestStreak } = summarise(activity);

  return <div className="github-activity card">
    <div className="github-activity-head"><p>Contributions <span>· last 12 months</span></p><a href={`https://github.com/${activity.username}`} target="_blank" rel="noreferrer">@{activity.username}<IconArrowUpRight size={12} stroke={1.5} aria-hidden="true" /><span className="visually-hidden"> (opens in new tab)</span></a></div>
    <dl className="github-stats">
      <div><dt>Contributions</dt><dd>{total.toLocaleString("en-US")}</dd></div>
      <div><dt>Active days</dt><dd>{activeDays.toLocaleString("en-US")}</dd></div>
      <div><dt>Longest streak</dt><dd>{longestStreak} <span>days</span></dd></div>
    </dl>
    <HeatmapCalendar data={activity.days.map(day => ({ date: day.date, value: day.level }))} />
  </div>;
}
