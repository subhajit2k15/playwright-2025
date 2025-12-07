#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// Usage: set env SUITE=name (optional). Example:
//   SUITE=orangehrm node scripts/generateAllure.js

const suite = process.env.SUITE || process.argv[2] || 'full';
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const outDir = process.env.ALLURE_OUT_DIR || `allure-report-${suite}-${timestamp}`;
const resultsDir = process.env.ALLURE_RESULTS_DIR || 'allure-results';

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

async function zipDir(sourceDir, outPath) {
  const archive = archiver('zip', { zlib: { level: 9 } });
  const stream = fs.createWriteStream(outPath);

  return new Promise((resolve, reject) => {
    archive
      .directory(sourceDir, false)
      .on('error', err => reject(err))
      .pipe(stream);

    stream.on('close', () => resolve());
    archive.finalize();
  });
}

(async function main() {
  try {
    if (!fs.existsSync(resultsDir)) {
      console.error(`Allure results directory '${resultsDir}' not found. Run tests first to generate results.`);
      process.exit(1);
    }

    // Generate the report
    run(`npx allure generate ${resultsDir} -o ${outDir} --clean`);

    // Zip the report for easy emailing
    const zipName = `${outDir}.zip`;
    console.log(`Zipping report to ${zipName}...`);
    await zipDir(outDir, zipName);
    console.log(`Allure report generated: ${outDir}`);
    console.log(`Email-ready zip created: ${zipName}`);
    console.log('You can attach the zip to an email or upload it to your CI artifacts.');
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
