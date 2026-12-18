'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..', 'site');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(match => match[1]).filter(value => !/^(?:[a-z]+:|\/\/|#)/i.test(value));
const missing = refs.filter(value => !fs.existsSync(path.join(root, value)));
if (missing.length) {
  console.error(`Missing files in Pages package: ${missing.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${refs.length} local HTML assets in the Pages package.`);
}
const shell = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
for (const required of ['./question-bank.js', './exam-engine.js', './maritime-publications.js', './publication-library.js']) {
  if (!shell.includes(required)) {
    console.error(`Offline app shell does not include ${required}`);
    process.exitCode = 1;
  }
}
