// Generates data/github-snapshot.json from GitHub's GraphQL API when GITHUB_TOKEN is set.
// Safe to run in prebuild: if GITHUB_TOKEN is absent, exits 0 without touching any existing snapshot.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const USERNAME = 'dotfn';
const OUTPUT_PATH = join(process.cwd(), 'data', 'github-snapshot.json');

const QUERY = `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    }
  }
`;

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();

  if (!token) {
    console.log(
      'github-snapshot: GITHUB_TOKEN is not set; skipping refresh and preserving existing data/github-snapshot.json.',
    );
    return;
  }

  let response;
  try {
    response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'dotfn-portfolio-snapshot',
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { login: USERNAME },
      }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `github-snapshot: network error fetching GitHub GraphQL (${message}); preserving existing snapshot.`,
    );
    return;
  }

  if (!response.ok) {
    console.warn(
      `github-snapshot: GitHub GraphQL returned HTTP ${response.status}; preserving existing snapshot.`,
    );
    return;
  }

  const payload = await response.json();
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    console.warn(
      `github-snapshot: GitHub GraphQL returned errors (${payload.errors[0]?.message ?? 'unknown'}); preserving existing snapshot.`,
    );
    return;
  }

  const calendar = payload?.data?.user?.contributionsCollection?.contributionCalendar;
  const weeks = calendar?.weeks;
  if (!Array.isArray(weeks) || weeks.length === 0) {
    console.warn('github-snapshot: empty contributionCalendar; preserving existing snapshot.');
    return;
  }

  const contributions = [];
  for (const week of weeks) {
    if (!Array.isArray(week?.contributionDays)) continue;
    for (const day of week.contributionDays) {
      if (typeof day?.date === 'string' && typeof day?.contributionCount === 'number') {
        contributions.push({
          date: day.date,
          count: day.contributionCount,
        });
      }
    }
  }

  if (contributions.length === 0) {
    console.warn('github-snapshot: 0 contribution days parsed; preserving existing snapshot.');
    return;
  }

  const totalContributions =
    typeof calendar.totalContributions === 'number'
      ? calendar.totalContributions
      : contributions.reduce((sum, item) => sum + item.count, 0);

  const snapshot = {
    generatedAt: new Date().toISOString(),
    username: USERNAME,
    totalContributions,
    contributions,
  };

  mkdirSync(join(process.cwd(), 'data'), { recursive: true });
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');

  const firstDate = contributions[0]?.date;
  const lastDate = contributions[contributions.length - 1]?.date;
  console.log(
    `github-snapshot: wrote ${contributions.length} days (${firstDate} to ${lastDate}, total=${totalContributions}) to data/github-snapshot.json`,
  );
}

main();
