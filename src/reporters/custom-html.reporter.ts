import {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
  Suite,
  FullConfig,
} from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface TestRecord {
  title: string;
  fullTitle: string;
  status: string;
  duration: number;
  errors: string[];
  retries: number;
  suite: string;
}

export default class CustomHtmlReporter implements Reporter {
  private results: TestRecord[] = [];
  private startTime = Date.now();
  private outputPath = 'test-results/custom-dashboard.html';

  onBegin(_config: FullConfig, _suite: Suite): void {
    this.startTime = Date.now();
    console.log('\n🚀 Custom HTML Reporter initialized');
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.results.push({
      title: test.title,
      fullTitle: test.titlePath().join(' > '),
      status: result.status,
      duration: result.duration,
      errors: result.errors.map((e) => e.message ?? String(e)).filter(Boolean),
      retries: result.retry,
      suite: test.parent.title,
    });
  }

  onEnd(result: FullResult): void {
    const totalDuration = Date.now() - this.startTime;
    const passed = this.results.filter((r) => r.status === 'passed').length;
    const failed = this.results.filter((r) => r.status === 'failed').length;
    const skipped = this.results.filter((r) => r.status === 'skipped').length;
    const total = this.results.length;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0';

    const html = this.generateHtml({ passed, failed, skipped, total, passRate, totalDuration, status: result.status });
    fs.mkdirSync(path.dirname(this.outputPath), { recursive: true });
    fs.writeFileSync(this.outputPath, html, 'utf-8');
    console.log(`\n📊 Custom dashboard: ${path.resolve(this.outputPath)}`);
  }

  private generateHtml(summary: { passed: number; failed: number; skipped: number; total: number; passRate: string; totalDuration: number; status: string }): string {
    const statusColor = summary.failed > 0 ? '#ef4444' : '#22c55e';
    const rows = this.results
      .map((r) => {
        const icon = r.status === 'passed' ? '✅' : r.status === 'failed' ? '❌' : '⏭️';
        const rowClass = r.status === 'passed' ? '' : r.status === 'failed' ? 'row-fail' : 'row-skip';
        const errors = r.errors.length > 0
          ? `<br><small style="color:#ef4444">${r.errors[0].substring(0, 120)}...</small>`
          : '';
        return `<tr class="${rowClass}">
          <td>${icon}</td>
          <td title="${r.fullTitle}">${r.title}</td>
          <td>${r.suite}</td>
          <td>${r.status}</td>
          <td>${(r.duration / 1000).toFixed(2)}s</td>
          <td>${r.retries}</td>
          <td>${errors}</td>
        </tr>`;
      })
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Test Dashboard — Playwright Ultimate Enterprise</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; padding: 24px; }
    h1 { font-size: 28px; margin-bottom: 4px; color: #f1f5f9; }
    .subtitle { color: #94a3b8; margin-bottom: 32px; font-size: 14px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 32px; }
    .card { background: #1e293b; border-radius: 12px; padding: 20px; text-align: center; border-left: 4px solid; }
    .card.total { border-color: #6366f1; }
    .card.passed { border-color: #22c55e; }
    .card.failed { border-color: #ef4444; }
    .card.skipped { border-color: #f59e0b; }
    .card.passrate { border-color: #06b6d4; }
    .card .value { font-size: 36px; font-weight: 700; }
    .card .label { font-size: 12px; color: #94a3b8; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; }
    .status-badge { display: inline-block; padding: 6px 16px; border-radius: 20px; font-weight: 600; font-size: 14px; margin-bottom: 32px; background: ${statusColor}22; color: ${statusColor}; border: 1px solid ${statusColor}44; }
    table { width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 12px; overflow: hidden; }
    th { background: #0f172a; padding: 12px 16px; text-align: left; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
    td { padding: 12px 16px; font-size: 13px; border-bottom: 1px solid #0f172a22; }
    tr:hover { background: #0f172a44; }
    .row-fail td { background: #ef444410; }
    .row-skip td { background: #f59e0b10; }
    .duration { font-size: 12px; color: #94a3b8; margin-top: 24px; }
  </style>
</head>
<body>
  <h1>🎭 Playwright Ultimate Enterprise</h1>
  <div class="subtitle">Test Execution Dashboard — ${new Date().toLocaleString()}</div>
  <div class="status-badge">Overall: ${summary.status.toUpperCase()}</div>

  <div class="cards">
    <div class="card total"><div class="value">${summary.total}</div><div class="label">Total Tests</div></div>
    <div class="card passed"><div class="value" style="color:#22c55e">${summary.passed}</div><div class="label">Passed</div></div>
    <div class="card failed"><div class="value" style="color:#ef4444">${summary.failed}</div><div class="label">Failed</div></div>
    <div class="card skipped"><div class="value" style="color:#f59e0b">${summary.skipped}</div><div class="label">Skipped</div></div>
    <div class="card passrate"><div class="value" style="color:#06b6d4">${summary.passRate}%</div><div class="label">Pass Rate</div></div>
  </div>

  <table>
    <thead><tr><th></th><th>Test Name</th><th>Suite</th><th>Status</th><th>Duration</th><th>Retries</th><th>Error</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="duration">Total duration: ${(summary.totalDuration / 1000).toFixed(1)}s</div>
</body>
</html>`;
  }
}
