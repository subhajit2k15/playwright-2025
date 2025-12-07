const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(cmd, opts = {}) {
  console.log('> ' + cmd);
  const res = spawnSync(cmd, { shell: true, stdio: 'inherit', ...opts });
  if (res.status !== 0) {
    const err = new Error(`Command failed: ${cmd}`);
    err.code = res.status;
    throw err;
  }
}

function timestamp() {
  const d = new Date();
  return d.toISOString().replace(/[:.]/g, '-');
}

function findFirstImage(dir) {
  const exts = ['.png', '.jpg', '.jpeg', '.webp'];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isFile() && exts.includes(path.extname(e.name).toLowerCase())) return p;
    if (e.isDirectory()) {
      const found = findFirstImage(p);
      if (found) return found;
    }
  }
  return null;
}

async function zipReportDir(reportDir, outZip) {
  try {
    // Try to use archiver if installed
    const archiver = require('archiver');
    const output = fs.createWriteStream(outZip);
    const archive = archiver('zip', { zlib: { level: 9 } });
    return new Promise((resolve, reject) => {
      output.on('close', () => resolve());
      archive.on('error', (err) => reject(err));
      archive.pipe(output);
      archive.directory(reportDir, false);
      archive.finalize();
    });
  } catch (err) {
    console.warn('archiver not available, falling back to zip command if present');
    // Try platform zip
    try {
      if (process.platform === 'win32') {
        // Use PowerShell Compress-Archive
        execSync(`powershell -Command "Compress-Archive -Path '${reportDir}\\*' -DestinationPath '${outZip}' -Force"`, { stdio: 'inherit' });
      } else {
        execSync(`zip -r '${outZip}' .`, { cwd: reportDir, stdio: 'inherit' });
      }
      return;
    } catch (e) {
      console.warn('zip fallback failed:', e.message || e);
      return;
    }
  }
}

function writeLatestMeta(outDir, zipPath) {
  const meta = {
    report: outDir,
    zip: zipPath || null,
    timestamp: new Date().toISOString()
  };
  fs.writeFileSync('latest-report.json', JSON.stringify(meta, null, 2));
}

function copyPreviewImage(foundImage) {
  if (!foundImage) return null;
  const target = path.resolve('latest-report-preview' + path.extname(foundImage));
  fs.copyFileSync(foundImage, target);
  // Also update a small markdown for quick viewing in repo
  const md = `# Latest Report Preview\n\n![latest report preview](${path.basename(target)})\n`;
  fs.writeFileSync('LATEST_REPORT.md', md);
  return path.basename(target);
}

async function main() {
  // args: optional suiteName and testsPath
  const suite = process.argv[2] || 'suite';
  const testsPath = process.argv[3] || '';

  // Run Playwright tests (use provided path or default)
  const testCmd = testsPath ? `npx playwright test ${testsPath}` : `npx playwright test`;
  const skipTests = process.env.SKIP_TESTS;
  if (skipTests) {
    console.log('SKIP_TESTS set — skipping running Playwright tests');
  } else {
    try {
      run(testCmd, { env: process.env });
    } catch (err) {
      console.warn('playwright test command failed (exit code ' + (err.code || '?') + '), continuing to collect report artifacts');
    }
  }

  // Move/rename the playwright-report folder if exists
  const reportDir = fs.existsSync('playwright-report') ? `playwright-report` : null;
  if (!reportDir) {
    console.warn('No playwright-report folder found');
    return;
  }

  const outDir = `${reportDir}-${suite}-${timestamp()}`;
  try {
    fs.renameSync(reportDir, outDir);
  } catch (e) {
    console.warn('rename failed, attempting copy fallback:', e.message || e);
    try {
      // Node 16+ has fs.cpSync for recursive copies
      if (fs.cpSync) {
        fs.cpSync(reportDir, outDir, { recursive: true });
      } else {
        // fallback: manual copy via child_process
        execSync(`xcopy "${reportDir}" "${outDir}" /E /I /Q /Y`, { stdio: 'inherit' });
      }
    } catch (copyErr) {
      console.warn('copy fallback failed:', copyErr.message || copyErr);
    }
  }

  // Try to zip the report
  const zipName = `${outDir}.zip`;
  try {
    await zipReportDir(outDir, zipName);
  } catch (e) {
    console.warn('Zipping report failed:', e.message || e);
  }

  // Write latest metadata and create preview image
  writeLatestMeta(outDir, fs.existsSync(zipName) ? zipName : null);

  // Find first image and copy as preview
  const firstImage = findFirstImage(outDir);
  const preview = copyPreviewImage(firstImage);
  if (preview) console.log('Wrote preview image:', preview);

  // Auto-open report unless CI or SKIP_AUTO_OPEN
  const skipOpen = process.env.CI || process.env.SKIP_AUTO_OPEN;
  if (!skipOpen) {
    try {
      run(`npx playwright show-report ${outDir}`);
    } catch (e) {
      console.warn('Failed to open report:', e.message || e);
    }
  } else {
    console.log('Skipping auto-open (CI or SKIP_AUTO_OPEN set)');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
