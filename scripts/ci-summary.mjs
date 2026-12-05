// Turns Playwright's JSON report (results/results.json, written on CI) into a Markdown summary: the totals,
// a row per project, and the failed and flaky tests with their first error line. The summary is written to
// results/summary.md (posted on pull requests) and appended to the GitHub Actions job summary.
//
// Usage: node scripts/ci-summary.mjs [results.json] [summary.md]
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const [input = 'results/results.json', output = 'results/summary.md'] = process.argv.slice(2);
const { GITHUB_STEP_SUMMARY, GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;

/** Terminal colour codes (ESC [ ... m) in Playwright's error messages. */
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
const plain = (text) => (text ?? '').replace(ANSI, '').trim();
/** Table cells cannot hold pipes or new lines. */
const cell = (text) =>
  plain(text)
    .replace(/\|/g, '\\|')
    .replace(/\s*\n\s*/g, ' ');
const duration = (ms) =>
  ms >= 60_000 ? `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s` : `${Math.round(ms / 1000)}s`;

/** Every test in the report, with the describe titles in front of its own. */
function collect(suite, titles = [], out = []) {
  const path = suite.title && !suite.title.endsWith('.ts') ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      const last = test.results.at(-1);
      out.push({
        title: [...path, spec.title].join(' › '),
        file: `${spec.file}:${spec.line}`,
        project: test.projectName,
        status: test.status, // expected | unexpected | flaky | skipped
        error: plain(last?.error?.message ?? last?.errors?.[0]?.message).split('\n')[0],
      });
    }
  }
  for (const child of suite.suites ?? []) collect(child, path, out);
  return out;
}

function summarize(report) {
  const tests = report.suites.flatMap((suite) => collect(suite));
  const { expected = 0, unexpected = 0, flaky = 0, skipped = 0, duration: ms = 0 } = report.stats ?? {};
  const failedRun = unexpected > 0 || (report.errors ?? []).length > 0;

  const lines = [
    `## ${failedRun ? '❌' : '✅'} Playwright: ${expected + flaky} passed${unexpected ? `, ${unexpected} failed` : ''}${flaky ? `, ${flaky} flaky` : ''}`,
    '',
    '| ✅ Passed | ❌ Failed | ⚠️ Flaky | ⏭️ Skipped | ⏱️ Duration |',
    '| ---: | ---: | ---: | ---: | ---: |',
    `| ${expected} | ${unexpected} | ${flaky} | ${skipped} | ${duration(ms)} |`,
    '',
    '<details><summary>Per project</summary>',
    '',
    '| Project | Passed | Failed | Flaky | Skipped |',
    '| --- | ---: | ---: | ---: | ---: |',
  ];
  const projects = [...new Set(tests.map((t) => t.project))].sort();
  for (const project of projects) {
    const of = (status) => tests.filter((t) => t.project === project && t.status === status).length;
    lines.push(`| ${project} | ${of('expected')} | ${of('unexpected')} | ${of('flaky')} | ${of('skipped')} |`);
  }
  lines.push('', '</details>', '');

  const section = (heading, status, withError) => {
    const list = tests.filter((t) => t.status === status);
    if (!list.length) return;
    lines.push(`### ${heading} (${list.length})`, '', withError ? '| Test | Project | Error |' : '| Test | Project |');
    lines.push(withError ? '| --- | --- | --- |' : '| --- | --- |');
    for (const t of list) {
      const name = `${cell(t.title)}<br/><sub>${cell(t.file)}</sub>`;
      lines.push(
        withError ? `| ${name} | ${t.project} | ${cell(t.error).slice(0, 200)} |` : `| ${name} | ${t.project} |`,
      );
    }
    lines.push('');
  };
  section('❌ Failed', 'unexpected', true);
  section('⚠️ Flaky (passed on a retry)', 'flaky', false);

  for (const error of report.errors ?? []) lines.push(`> ❗ ${cell(error.message).slice(0, 300)}`, '');
  return lines;
}

function links() {
  if (!GITHUB_REPOSITORY) return [];
  const [owner, repo] = GITHUB_REPOSITORY.split('/');
  const run = `${GITHUB_SERVER_URL ?? 'https://github.com'}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
  return [
    `📦 [Playwright HTML report and traces](${run}#artifacts) · ` +
      `📊 [Allure report](https://${owner.toLowerCase()}.github.io/${repo}/) (updated after full runs on the default branch)`,
  ];
}

const body = existsSync(input)
  ? [...summarize(JSON.parse(readFileSync(input, 'utf8'))), ...links()]
  : [
      '## ⚠️ Playwright: no results',
      '',
      `\`${input}\` was not written, so the tests did not run to the end.`,
      '',
      ...links(),
    ];
const markdown = `${body.join('\n')}\n`;

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, markdown);
if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, markdown);
console.log(markdown);
