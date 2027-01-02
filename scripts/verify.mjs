import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
let passed = 0;
let failed = 0;

function check(name, cond, detail = '') {
  if (cond) {
    passed++;
    console.log(`PASS: ${name}`);
  } else {
    failed++;
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
check('index.html has DOCTYPE', /^<!DOCTYPE html>/i.test(html.trim()));
check('index.html has viewport meta', /<meta\s+name="viewport"/i.test(html));
check('index.html has description meta', /<meta\s+name="description"\s+content="[^"]{20,}"/i.test(html));
check('index.html has Open Graph meta', /property="og:title"/i.test(html) && /property="og:description"/i.test(html) && /property="og:image"/i.test(html));
check('index.html has Twitter Card meta', /name="twitter:card"/i.test(html));
check('index.html has favicon', /<link\s+rel="icon"/i.test(html));
check('index.html has zero-overflow mobile guard', /overflow-x:\s*(clip|hidden)/i.test(html));
check('index.html cross-links to tom61-bl/ielts-trainer', /github\.com\/tom61-bl\/ielts-trainer/i.test(html));

// Verify chart assets exist
for (const asset of ['assets/chart-population.png', 'assets/chart-recycling.png']) {
  check(`Asset exists: ${asset}`, fs.existsSync(path.join(root, asset)));
}

// Verify inline JS syntax
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m => !/\bsrc=/i.test(m[1]));
check('index.html has application script', scripts.length > 0);
scripts.forEach((m, i) => {
  try {
    new vm.Script(m[2], { filename: `inline-script-${i}.js` });
    check(`inline script #${i + 1} parses cleanly`, true);
  } catch (err) {
    check(`inline script #${i + 1} parses cleanly`, false, err.message);
  }
});

check('MIT LICENSE exists', fs.existsSync(path.join(root, 'LICENSE')) && /MIT License/i.test(fs.readFileSync(path.join(root, 'LICENSE'), 'utf8')));
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
check('README cross-links to tom61-bl/ielts-trainer', /github\.com\/tom61-bl\/ielts-trainer/i.test(readme));
const mdImgs = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(m => m[1]).filter(u => !/^https?:\/\//i.test(u));
check('README embeds local preview image', mdImgs.length > 0);
for (const img of mdImgs) {
  const clean = img.replace(/^\.\//, '');
  check(`README image exists: ${clean}`, fs.existsSync(path.join(root, clean)));
}

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
