// Saves public GitHub activity to profile/data/github.json. Needs GITHUB_TOKEN.
// Counts public work only, so the numbers match what a visitor can check, whoever's token runs this.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN first, for example: GITHUB_TOKEN=$(gh auth token) node profile/fetch.mjs');
const { username, since } = JSON.parse(await readFile(new URL('config.json', import.meta.url), 'utf8'));

const years = Array.from({ length: new Date().getUTCFullYear() - since + 1 }, (_, i) => since + i);
const query = `query($login:String!,$prs:String!,$issues:String!){
  prs:search(type:ISSUE,query:$prs){issueCount}
  issues:search(type:ISSUE,query:$issues){issueCount}
  user(login:$login){
    repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,orderBy:{field:STARGAZERS,direction:DESC}){totalCount nodes{stargazerCount}}
    recent:contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}
    ${years.map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){
      totalCommitContributions commitContributionsByRepository(maxRepositories:100){repository{isPrivate} contributions{totalCount}}}`).join('\n')}
  }}`;
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
  body: JSON.stringify({ query, variables: { login: username, prs: `author:${username} type:pr is:public`, issues: `author:${username} type:issue is:public` } }),
});
const result = await response.json();
if (!response.ok || result.errors || !result.data?.user) throw new Error(`GitHub API ${response.status}: ${JSON.stringify(result.errors ?? result)}`);

const { user, prs, issues } = result.data;
const publicCommits = ({ totalCommitContributions, commitContributionsByRepository }) => commitContributionsByRepository
  .filter((r) => r.repository.isPrivate).reduce((left, r) => left - r.contributions.totalCount, totalCommitContributions);
const data = {
  stats: {
    commits: years.reduce((sum, y) => sum + publicCommits(user[`y${y}`]), 0),
    pullRequests: prs.issueCount,
    issues: issues.issueCount,
    stars: user.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
    repositories: user.repositories.totalCount,
  },
  calendar: user.recent.contributionCalendar,
};
await mkdir(new URL('data/', import.meta.url), { recursive: true });
await writeFile(new URL('data/github.json', import.meta.url), JSON.stringify(data));
console.log(data.stats, `${data.calendar.totalContributions} contributions in the last year`);
