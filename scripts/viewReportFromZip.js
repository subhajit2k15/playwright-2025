#!/usr/bin/env node

/**
 * Extract and open an Allure report ZIP
 * Usage: node scripts/viewReportFromZip.js <zip-file> [port]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const AdmZip = require('adm-zip');
const http = require('http');

const zipPath = process.argv[2];
const port = process.argv[3] || 8080;

if (!zipPath) {
  console.error('Usage: node viewReportFromZip.js <zip-file> [port]');
  console.error('Example: node viewReportFromZip.js allure-report-orangehrm-2025-12-07T21-01-50-220Z.zip 8080');
  process.exit(1);
}

if (!fs.existsSync(zipPath)) {
  console.error(`❌ File not found: ${zipPath}`);
  process.exit(1);
}

const extractDir = path.join(path.dirname(zipPath), 'temp_report_viewer');

try {
  // Extract ZIP
  console.log(`📦 Extracting ${path.basename(zipPath)}...`);
  const zip = new AdmZip(zipPath);
  zip.extractAllTo(extractDir, true);
  
  // Find index.html
  const indexPath = path.join(extractDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error('❌ index.html not found in ZIP');
    process.exit(1);
  }

  // Start simple HTTP server
  const server = http.createServer((req, res) => {
    let filePath = path.join(extractDir, req.url === '/' ? 'index.html' : req.url);
    
    if (!filePath.startsWith(extractDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.ico': 'image/x-icon',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml'
    };

    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(fs.readFileSync(filePath));
  });

  server.listen(port, () => {
    const url = `http://localhost:${port}`;
    console.log(`✅ Server running on ${url}`);
    console.log(`📂 Report extracted to: ${extractDir}`);
    console.log('');
    console.log('Press Ctrl+C to stop the server');
    
    // Try to open in browser
    try {
      const start = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
      execSync(`${start} "${url}"`, { stdio: 'ignore' });
      console.log(`🌐 Opened in browser\n`);
    } catch (e) {
      // Silently fail if browser open fails
    }
  });

  // Cleanup on exit
  process.on('SIGINT', () => {
    console.log('\n⏹️  Stopping server...');
    server.close();
    try {
      fs.rmSync(extractDir, { recursive: true, force: true });
      console.log('🗑️  Cleaned up temporary files');
    } catch (e) {
      // Ignore cleanup errors
    }
    process.exit(0);
  });

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
