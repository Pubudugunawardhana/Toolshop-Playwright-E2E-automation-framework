import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';
import type { Result } from 'axe-core';
import testData from '../data/testData.json';

/** WCAG 2.1 level A and AA: the level most accessibility laws and company policies ask for. */
const WCAG_21_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Only these fail a test; minor and moderate findings are still in the attached report. */
const BLOCKING = new Set(['serious', 'critical']);

/** An issue the site already has and the suite cannot fix: it is reported, but does not fail the test. */
type KnownIssue = { rule: string; pages: string[]; reason: string };
const knownIssues: KnownIssue[] = testData.a11yKnownIssues;

function isKnown(rule: string, pageName: string): boolean {
  return knownIssues.some(
    (issue) => issue.rule === rule && (issue.pages.includes('*') || issue.pages.includes(pageName)),
  );
}

/**
 * Scans the page as it is now with axe-core against WCAG 2.1 AA and attaches the full results to the test
 * (HTML report and Allure). Returns the serious and critical violations that are not on the known-issues
 * baseline in testData.json; the spec asserts that this list is empty.
 */
export async function scanAccessibility(page: Page, testInfo: TestInfo, pageName: string): Promise<Result[]> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_21_AA).analyze();

  await testInfo.attach(`axe results – ${pageName}`, {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });

  const blocking = results.violations.filter((v) => BLOCKING.has(v.impact ?? ''));
  const known = blocking.filter((v) => isKnown(v.id, pageName));
  for (const violation of known) {
    testInfo.annotations.push({
      type: 'known a11y issue',
      description: `${pageName}: ${violation.id} (${violation.impact}, ${violation.nodes.length} element(s))`,
    });
  }
  return blocking.filter((v) => !isKnown(v.id, pageName));
}

/** A readable failure message: one block per violation, with a few of the elements it was found on. */
export function describeViolations(violations: Result[]): string {
  return violations
    .map((v) => {
      const targets = v.nodes.slice(0, 3).map((node) => `    ${node.target.join(' ')}`);
      const more = v.nodes.length > 3 ? [`    …and ${v.nodes.length - 3} more`] : [];
      return [`[${v.impact}] ${v.id}: ${v.help}`, `  ${v.helpUrl}`, ...targets, ...more].join('\n');
    })
    .join('\n\n');
}
