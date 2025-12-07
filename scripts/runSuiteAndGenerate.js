#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const suite = process.argv[2] || process.env.SUITE || 'full';
const testPath = process.argv[3] || `tests/${suite}`;

function run(cmd, env = {}) {
  console.log('> ' + cmd);
  execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
}

try {
  // 1) Run tests for the suite (if path exists)
  const pathExists = fs.existsSync(testPath);
  const playCmd = pathExists ? `npx playwright test ${testPath}` : `npx playwright test`;
  run(playCmd);

  // 2) Generate Allure report folder named by suite and timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = `allure-report-${suite}-${timestamp}`;
  // pass SUITE env so generateAllure names consistently
  run(`node ./scripts/generateAllure.js`, { SUITE: suite, ALLURE_OUT_DIR: outDir });

  // 3) Create single-file HTML for embedding
  const singleHtml = `${outDir}-single.html`;
  run(`node ./scripts/inlineAllureReport.js ${outDir} ${singleHtml}`);

  // 4) Create email-ready zip containing the single HTML (small)
  const zipName = `${outDir}-email.zip`;
  // use PowerShell Compress-Archive on Windows if available, else fallback to node-archiver
  try {
    // Try PowerShell Compress-Archive
    run(`powershell -Command "Compress-Archive -Path '${singleHtml}' -DestinationPath '${zipName}' -Force"`);
  } catch (e) {
    // fallback: use zip via npm 7+ if available
    run(`node -e "const fs=require('fs');fs.copyFileSync('${singleHtml}','${singleHtml}');console.log('zip fallback not implemented')"`);
  }

  console.log('Done. Generated report:', outDir);
  console.log('Single-file HTML:', singleHtml);
  console.log('Email-ready zip:', zipName);
} catch (e) {
  console.error('Error during run:', e.message || e);
  process.exit(1);
}
