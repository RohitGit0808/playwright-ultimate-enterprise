import { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { A11yScanResult, A11yViolation } from '../types';

export type WcagLevel = 'wcag2a' | 'wcag2aa' | 'wcag21aa' | 'wcag22aa' | 'best-practice';

export interface ScanOptions {
  include?: string[];
  exclude?: string[];
  tags?: WcagLevel[];
  disableRules?: string[];
}

export async function scanPageForViolations(
  page: Page,
  options: ScanOptions = {},
): Promise<A11yScanResult> {
  let builder = new AxeBuilder({ page });

  if (options.include?.length) {
    options.include.forEach((selector) => { builder = builder.include(selector); });
  }
  if (options.exclude?.length) {
    options.exclude.forEach((selector) => { builder = builder.exclude(selector); });
  }
  if (options.tags?.length) {
    builder = builder.withTags(options.tags);
  }
  if (options.disableRules?.length) {
    builder = builder.disableRules(options.disableRules);
  }

  const results = await builder.analyze();

  const violations: A11yViolation[] = results.violations.map((v) => ({
    id: v.id,
    impact: (v.impact as A11yViolation['impact']) ?? 'minor',
    description: v.description,
    help: v.help,
    helpUrl: v.helpUrl,
    nodes: v.nodes.length,
  }));

  return {
    url: page.url(),
    violations,
    passes: results.passes.length,
    incomplete: results.incomplete.length,
    inapplicable: results.inapplicable.length,
  };
}

export async function scanComponentForViolations(
  page: Page,
  componentSelector: string,
  tags: WcagLevel[] = ['wcag2aa'],
): Promise<A11yScanResult> {
  return scanPageForViolations(page, { include: [componentSelector], tags });
}

export function generateA11yReport(result: A11yScanResult): string {
  const { violations, passes, incomplete, url } = result;
  const critical = violations.filter((v) => v.impact === 'critical');
  const serious = violations.filter((v) => v.impact === 'serious');
  const moderate = violations.filter((v) => v.impact === 'moderate');
  const minor = violations.filter((v) => v.impact === 'minor');

  return [
    `\n♿ ACCESSIBILITY SCAN REPORT`,
    `URL: ${url}`,
    `─────────────────────────────────────────`,
    `✅ Passes:      ${passes}`,
    `⚠️  Incomplete:  ${incomplete}`,
    `❌ Violations:  ${violations.length}`,
    ``,
    violations.length > 0 ? `VIOLATION BREAKDOWN:` : `No violations found 🎉`,
    critical.length > 0 ? `  🔴 Critical (${critical.length}): ${critical.map((v) => v.id).join(', ')}` : '',
    serious.length > 0 ? `  🟠 Serious  (${serious.length}): ${serious.map((v) => v.id).join(', ')}` : '',
    moderate.length > 0 ? `  🟡 Moderate (${moderate.length}): ${moderate.map((v) => v.id).join(', ')}` : '',
    minor.length > 0 ? `  🔵 Minor    (${minor.length}): ${minor.map((v) => v.id).join(', ')}` : '',
    `─────────────────────────────────────────`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function getViolationsByImpact(
  violations: A11yViolation[],
  impact: A11yViolation['impact'],
): A11yViolation[] {
  return violations.filter((v) => v.impact === impact);
}
