import { NextResponse } from 'next/server';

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
}

interface GitHubEvent {
  type?: string;
  repo?: { name?: string };
  created_at?: string;
  payload?: {
    commits?: { message: string; sha: string }[];
  };
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return NextResponse.json(
      {
        simulated: true,
        totalContributions: 0,
        contributions: [],
        commits: [],
      },
      { status: 200 },
    );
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
    }).then((res) => {
      if (!res.ok) throw new Error(`REST API returned status ${res.status}`);
      return res.json() as Promise<GitHubEvent[]>;
    });

    const [gqlData, restEvents] = await Promise.all([gqlPromise, restPromise]);

    const calendar = gqlData?.data?.user?.contributionsCollection?.contributionCalendar;
    const totalContributions = calendar?.totalContributions ?? 0;
    const contributions: { date: string; count: number }[] = [];

    calendar?.weeks?.forEach((week) => {
      week.contributionDays?.forEach((day) => {
        contributions.push({
          date: day.date,
          count: day.contributionCount,
        });
      });
    });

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
