const token = process.env.GH_TOKEN;
const repo = 'RamenRuss/nakhodka-eparchy';
const headers = { Authorization: `token ${token}`, 'User-Agent': 'nakhodka-eparchy', Accept: 'application/vnd.github+json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let run = null;
for (let i = 0; i < 30; i++) {
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/runs?per_page=5`, { headers });
  const j = await r.json();
  run = (j.workflow_runs || []).find((x) => x.name === 'Сборка и публикация');
  if (run && run.status !== 'queued') break;
  await sleep(10000);
}
if (!run) {
  console.log('deploy run не найден');
  process.exit(1);
}
console.log('run:', run.html_url, run.status, run.conclusion || '-');

for (let i = 0; i < 60 && run.status !== 'completed'; i++) {
  await sleep(15000);
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/runs/${run.id}`, { headers });
  run = await r.json();
  console.log(`${i}: ${run.status} / ${run.conclusion || '-'}`);
}

const jobs = await (await fetch(`https://api.github.com/repos/${repo}/actions/runs/${run.id}/jobs`, { headers })).json();
for (const job of jobs.jobs || []) {
  console.log(`job ${job.name}: ${job.conclusion}`);
  for (const step of job.steps || []) console.log(`  - ${step.name}: ${step.conclusion}`);
}

try {
  const page = await fetch('https://ramenruss.github.io/nakhodka-eparchy/', { redirect: 'follow' });
  console.log('site:', page.status, page.headers.get('content-type'));
} catch (e) {
  console.log('site error:', e.message);
}
