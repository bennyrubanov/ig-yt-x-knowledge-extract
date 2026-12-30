'use strict';
// Removes the credit lines Claude's cloud adds to pull request descriptions (Benny, 2026-12-29 and 30). The cloud adds its
// footer back on every save, so no instruction to an agent can keep it off. How it runs: docs/PR-CREDIT-LINES.md.
// Usage: GITHUB_REPOSITORY=owner/name [DAYS=8] node scripts/pr-credit-lines.cjs [number]
// With no number: every pull request updated in the last DAYS days. Only the repo owner's own pull requests are changed.
const { execFileSync } = require('node:child_process');

const SESSION = String.raw`https://claude\.ai/code/session_\w+`;
const LINES = [
  String.raw`_Requested by \*\*[^*\n]+\*\*(?: · \[project thread\]\(https://claude\.ai/code/project/[^)\s]*\))?_`,
  String.raw`(?:🤖 )?_?Generated (?:by|with) \[Claude Code\]\(https://claude\.(?:ai|com)/[^)\s]*\)_?`,
  String.raw`Claude Code \([^)\s]+\), \[session\]\(${SESSION}\)`,
  SESSION,
];
const CREDIT = new RegExp(`^(?:${LINES.join('|')})$`, 'u');

// Drops only whole lines that are a credit line, and the rule (---) drawn above a footer.
function strip(body) {
  const kept = [];
  let removed = false;
  for (const line of body.split(/\r?\n/)) {
    if (!CREDIT.test(line.trim())) { kept.push(line); continue; }
    removed = true;
    if (!/Generated (?:by|with)/.test(line)) continue;
    let end = kept.length;
    while (end && !kept[end - 1].trim()) end--;
    if (end && kept[end - 1].trim() === '---') kept.length = end - 1;
  }
  return removed ? kept.join('\n').trimEnd() : body;
}

// Reads pages until one ends before `since`: a busy repo has hundreds of pull requests a week.
function updatedSince(since, page) {
  const pulls = [];
  for (let n = 1; ; n++) {
    const batch = page(n);
    pulls.push(...batch.filter((pull) => pull.updated_at >= since));
    if (batch.length < 100 || batch.at(-1).updated_at < since) return pulls;
  }
}

// A description written by anyone else is theirs.
const isOwners = (pull, repo) => pull.user.login === repo.split('/')[0];

function main(number) {
  const repo = process.env.GITHUB_REPOSITORY;
  const gh = (args, input) => execFileSync('gh', ['api', ...args], { input, encoding: 'utf8', maxBuffer: 1 << 26 });
  const read = (n) => JSON.parse(gh([`repos/${repo}/pulls/${n}`]));
  const since = new Date(Date.now() - Number(process.env.DAYS || 8) * 86_400_000).toISOString();
  const pulls = number ? [read(number)] : updatedSince(since, (n) =>
    JSON.parse(gh([`repos/${repo}/pulls?state=all&sort=updated&direction=desc&per_page=100&page=${n}`])));
  const credited = (pull) => isOwners(pull, repo) && strip(pull.body ?? '') !== (pull.body ?? '');
  const changed = new Set();
  for (const { number: n } of pulls.filter(credited)) {
    const pull = read(n); // again, so an edit made since the list was read is not overwritten
    if (changed.has(n) || !credited(pull)) continue;
    gh(['-X', 'PATCH', `repos/${repo}/pulls/${n}`, '--input', '-', '--silent'], JSON.stringify({ body: strip(pull.body) }));
    console.log(`Removed credit lines from #${n}`);
    changed.add(n);
  }
  console.log(`${changed.size} of ${pulls.length} changed`);
}

module.exports = { isOwners, strip, updatedSince };
if (require.main === module) main(process.argv[2]);
