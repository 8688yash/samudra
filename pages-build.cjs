'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const output = path.join(root, 'site');
const files = [
  'index.html', 'styles.css', 'question-bank.css', 'publication-library.css', 'knowledge-centre.css', 'app-overrides.css', 'manifest.webmanifest', 'service-worker.js',
  'icon.svg', 'logo.png', 'logo-192.png', 'knowledge-data.js', 'maritime-publications.js',
  'maritime-content.js', 'maritime-content-extra.js', 'maritime-content-expanded.js',
  'maritime-hierarchy.js', 'maritime-detail-notes.js', 'maritime-reference-2026.js', 'maritime-local-curriculum.js',
  'maritime-local-systems.js', 'maritime-topic-categorizer.js', 'calculators.js',
  'online-ai.js', 'app.js', 'assistant-routing.js', 'learning.js', 'question-bank.js', 'exam-engine.js', 'publication-library.js', 'model-ui.js', 'auth.js'
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of files) fs.copyFileSync(path.join(root, file), path.join(output, file));
fs.cpSync(path.join(root, 'vendor'), path.join(output, 'vendor'), { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
fs.writeFileSync(path.join(output, '.nojekyll'), '');
console.log(`Prepared ${files.length} app files and vendor assets for GitHub Pages.`);
