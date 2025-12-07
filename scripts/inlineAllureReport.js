const fs = require('fs');
const path = require('path');

// Usage: node inlineAllureReport.js <reportDir> [outputFile]
const reportDir = process.argv[2] || process.env.ALLURE_OUT_DIR || 'allure-report';
const outputFile = process.argv[3] || `${reportDir}-single.html`;

function readFileSafe(p) {
  try { return fs.readFileSync(p, 'utf8'); } catch { return null; }
}

function toDataUri(filePath) {
  const ext = path.extname(filePath).slice(1);
  const data = fs.readFileSync(filePath);
  const base64 = data.toString('base64');
  const mime = ext === 'svg' ? 'image/svg+xml' : (ext === 'css' ? 'text/css' : `image/${ext}`);
  return `data:${mime};base64,${base64}`;
}

let indexPath = path.join(reportDir, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('index.html not found in', reportDir);
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');

// Inline CSS links
html = html.replace(/<link[^>]+href="([^"]+)"[^>]*>/g, (m, href) => {
  const cssPath = path.join(reportDir, href);
  const content = readFileSafe(cssPath);
  if (content) return `<style>${content}</style>`;
  return m;
});

// Inline JS scripts
html = html.replace(/<script[^>]+src="([^"]+)"[^>]*>\s*<\/script>/g, (m, src) => {
  const jsPath = path.join(reportDir, src);
  const content = readFileSafe(jsPath);
  if (content) return `<script>${content}</script>`;
  return m;
});

// Inline images (img src)
html = html.replace(/src="([^"]+)"/g, (m, src) => {
  // only inline if file exists inside reportDir
  const filePath = path.join(reportDir, src);
  if (fs.existsSync(filePath)) {
    const dataUri = toDataUri(filePath);
    return `src="${dataUri}"`;
  }
  return m;
});

fs.writeFileSync(outputFile, html, 'utf8');
console.log('Written single-file report to', outputFile);
