export async function githubActivity() {
  try {
    const response = await fetch("https://github.com/users/devzshrc/contributions", {
      headers: { "user-agent": "devzshrc.in", "x-requested-with": "XMLHttpRequest" },
    });
    if (!response.ok) throw new Error("GitHub unavailable");
    const html = await response.text();
    const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
    const days = [...html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)].map(([cell]) => ({
      date: cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1],
      level: Number(cell.match(/data-level="(\d)"/)?.[1]),
    })).filter((day) => day.date && Number.isFinite(day.level)).sort((a, b) => a.date.localeCompare(b.date));
    if (!total || !days.length) throw new Error("GitHub data unavailable");
    let longest = 0;
    let streak = 0;
    let previous = 0;
    for (const day of days) {
      const date = Date.parse(`${day.date}T00:00:00Z`);
      streak = day.level > 0 ? (date - previous === 86400000 ? streak + 1 : 1) : 0;
      longest = Math.max(longest, streak);
      previous = date;
    }
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let current = 0;
    const lastActive = days.at(-1)?.level > 0 ? days.at(-1) : days.at(-2);
    if (lastActive && (lastActive.date === today || lastActive.date === yesterday)) {
      for (let i = days.indexOf(lastActive); i >= 0 && days[i].level > 0; i--) current++;
    }
    return Response.json({ total: Number(total.replaceAll(",", "")), current, longest, days }, { headers: { "cache-control": "public, max-age=3600" } });
  } catch {
    return Response.json({ error: "GitHub activity unavailable" }, { status: 502 });
  }
}
