#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Usage: node scripts/runSuiteReport.js <suiteName> [testPath]
// Example: node scripts/runSuiteReport.js orangehrm tests/orangehrm

const suite = process.argv[2] || process.env.SUITE || 'suite';
const testPath = process.argv[3] || `tests/${suite}`;

function run(cmd, env = {}) {
  console.log('> ' + cmd);
  execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

try {
  // Run Playwright tests (scoped to path if exists)
  const pathExists = fs.existsSync(testPath);
  const playCmd = pathExists ? `npx playwright test ${testPath}` : `npx playwright test`;
  run(playCmd);

  // After test run, Playwright HTML reporter outputs to playwright-report by default
  const reportDir = path.resolve('playwright-report');
  if (!fs.existsSync(reportDir)) {
    console.error('No Playwright HTML report found at playwright-report');
    process.exit(0);
  }

  // Move/rename report to include suite + timestamp
  const outName = `playwright-report-${suite}-${timestamp()}`;
  const outDir = path.resolve(outName);
  fs.renameSync(reportDir, outDir);
  console.log(`Moved report to ${outName}`);

  // Optionally create a zip for easy sharing (Windows uses Compress-Archive)
  if (process.platform === 'win32') {
    const zipName = `${outName}.zip`;
    try {
      run(`powershell -Command "Compress-Archive -Path '${outDir}/*' -DestinationPath '${zipName}' -Force"`);
      console.log(`Created ${zipName}`);
    } catch (e) {
      console.warn('Failed to create zip via PowerShell:', e.message || e);
    }
  }

  // Print final instructions
  console.log('Report ready:', outDir);
  console.log('Open with: npx playwright show-report ' + outDir);
} catch (e) {
  console.error('Error during run:', e.message || e);
  process.exit(1);
}
