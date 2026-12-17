// Updates the ?v= value on every local CSS and JS link in index.html and in each page folder
// (mql-routing/index.html and so on),
// so browsers load the new files after a deploy instead of a cached copy.
//
// Run from the site folder before each push:
//   node tools/bump-version.js             uses today's date, for example 20261216
//   node tools/bump-version.js 20270105    uses the value you give
//
// Run it twice on the same day and the second run adds -2, then -3, and so on.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
// index.html plus every folder that holds its own index.html
const pages = ['index.html'].concat(
  fs.readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.') && fs.existsSync(path.join(root, d.name, 'index.html')))
    .map((d) => d.name + '/index.html')
);

// href="…css" or src="…js" that points to a file on this site, with or without an old ?v=
const LINK = /((?:href|src)="(?![a-z][a-z0-9+.-]*:|\/\/|#)[^"?#]+\.(?:css|js))(?:\?v=[^"#]*)?(")/g;

function today() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return String(d.getFullYear()) + two(d.getMonth() + 1) + two(d.getDate());
}

function currentVersion() {
  for (const page of pages) {
    const found = /\.(?:css|js)\?v=([^"#]+)"/.exec(fs.readFileSync(path.join(root, page), 'utf8'));
    if (found) return found[1];
  }
  return '';
}

let version = process.argv[2];
if (version && !/^[\w.-]+$/.test(version)) {
  console.error('Use letters, numbers, dots or dashes only, for example 20261216.');
  process.exit(1);
}
if (!version) {
  const date = today();
  const current = currentVersion();
  if (current === date || current.startsWith(date + '-')) {
    version = date + '-' + (Number(current.split('-')[1] || 1) + 1);
  } else {
    version = date;
  }
}

let links = 0;
for (const page of pages) {
  const file = path.join(root, page);
  const before = fs.readFileSync(file, 'utf8');
  let count = 0;
  const after = before.replace(LINK, (match, start, quote) => { count += 1; return start + '?v=' + version + quote; });
  if (after !== before) fs.writeFileSync(file, after);
  links += count;
  if (count) console.log(String(count).padStart(2) + ' links  ' + page);
}
console.log('v=' + version + ' set on ' + links + ' links.');
