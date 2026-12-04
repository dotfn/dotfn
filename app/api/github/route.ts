import { NextResponse } from 'next/server';
import snapshotData from '@/data/github-snapshot.json';

export const dynamic = 'force-dynamic';

interface ContributionDay {
  contributionCount: number;
  date: string;
}

interface ContributionWeek {
  contributionDays?: ContributionDay[];
}

interface GitHubGraphQLResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions?: number;
          weeks?: ContributionWeek[];
        };
      };
    };
  };
  errors?: { message?: string }[];
}

interface GitHubEvent {
  type?: string;
  repo?: { name?: string };
  created_at?: string;
  payload?: {
    commits?: { message: string; sha: string }[];
  };
}

interface ContributionPoint {
  date: string;
  count: number;
}

interface SnapshotPayload {
  generatedAt?: string;
  username?: string;
  totalContributions?: number;
  contributions?: ContributionPoint[];
}

function buildFallbackResponse() {
  const snapshot = snapshotData as SnapshotPayload;
  const contributions = Array.isArray(snapshot.contributions)
    ? snapshot.contributions.filter(
        (item): item is ContributionPoint =>
          typeof item?.date === 'string' && typeof item?.count === 'number',
      )
    : [];

  if (contributions.length > 0) {
    const computedTotal = contributions.reduce((sum, item) => sum + item.count, 0);
    return NextResponse.json(
      {
        source: 'snapshot' as const,
        simulated: false,
        generatedAt: typeof snapshot.generatedAt === 'string' ? snapshot.generatedAt : null,
        totalContributions:
          typeof snapshot.totalContributions === 'number'
            ? snapshot.totalContributions
            : computedTotal,
        contributions,
        commits: [],
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=600',
        },
      },
    );
  }

  return NextResponse.json(
    {
      source: 'empty' as const,
      simulated: false,
      totalContributions: 0,
      contributions: [],
      commits: [],
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN?.trim();

  if (!token) {
    return buildFallbackResponse();
  }

  try {
    const gqlQuery = {
      query: `
        query {
          user(login: "dotfn") {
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
      `,
    };

    const gqlPromise = fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'dotfn-portfolio',
      },
      body: JSON.stringify(gqlQuery),
    }).then((res) => {
      if (!res.ok) throw new Error(`GraphQL API returned status ${res.status}`);
      return res.json() as Promise<GitHubGraphQLResponse>;
    });

    const restPromise = fetch('https://api.github.com/users/dotfn/events', {
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'dotfn-portfolio',
      },
    })
      .then((res) => {
        if (!res.ok) return [] as GitHubEvent[];
        return res.json() as Promise<GitHubEvent[]>;
      })
      .catch(() => [] as GitHubEvent[]);

    const [gqlData, restEvents] = await Promise.all([gqlPromise, restPromise]);

    if (Array.isArray(gqlData.errors) && gqlData.errors.length > 0) {
      return buildFallbackResponse();
    }

    const calendar = gqlData?.data?.user?.contributionsCollection?.contributionCalendar;
    const contributions: ContributionPoint[] = [];

    calendar?.weeks?.forEach((week) => {
      week.contributionDays?.forEach((day) => {
        contributions.push({
          date: day.date,
          count: day.contributionCount,
        });
      });
    });

    if (contributions.length === 0) {
      return buildFallbackResponse();
    }

    const totalContributions =
      typeof calendar?.totalContributions === 'number'
        ? calendar.totalContributions
        : contributions.reduce((sum, item) => sum + item.count, 0);

    const commits: { repo: string; message: string; sha: string; url: string; date: string }[] = [];
    if (Array.isArray(restEvents)) {
      for (const event of restEvents) {
        if (event.type !== 'PushEvent' || !event.payload?.commits) continue;
        const repoName = event.repo?.name ?? '';
        for (const commit of event.payload.commits) {
          if (commits.length >= 5) break;
          commits.push({
            repo: repoName.replace('dotfn/', ''),
            message: commit.message,
            sha: commit.sha.substring(0, 7),
            url: `https://github.com/${repoName}/commit/${commit.sha}`,
            date: event.created_at ?? '',
          });
        }
      }
    }

    return NextResponse.json(
      {
        source: 'live' as const,
        simulated: false,
        totalContributions,
        contributions,
        commits,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=600',
        },
      },
    );
  } catch {
    return buildFallbackResponse();
  }
}
