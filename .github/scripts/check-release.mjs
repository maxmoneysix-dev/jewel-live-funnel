import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const origin = 'https://maxmoneysix-dev.github.io/jewel-live-funnel/';
const disclosure = 'As an Amazon Associate I earn from qualifying purchases.';
const bannedMedia = /media-amazon\.com|ssl-images-amazon\.com|images-na\.ssl-images-amazon\.com/i;
const affiliateLink = /(?:[?&]|&amp;)tag\s*=|\b(?:amzn\.to|a\.co)\//i;
const failures = [];

function* publicFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* publicFiles(path);
    if (entry.isFile() && /\.(?:html|js|json)$/i.test(entry.name)) yield path;
  }
}

let fileCount = 0;
for (const file of publicFiles(root)) {
  fileCount += 1;
  const path = relative(root, file);
  const source = readFileSync(file, 'utf8');
  if (affiliateLink.test(source)) failures.push(`${path}: affiliate tag or short link found during pre-monetization`);
  if (file.endsWith('.html')) {
    const markup = source.replace(/<script[\s\S]*?<\/script>/gi, '');
    if (markup.includes('$')) failures.push(`${path}: dollar sign in HTML`);
    if (bannedMedia.test(markup)) failures.push(`${path}: banned image host in HTML`);
    if (!markup.includes(disclosure)) failures.push(`${path}: missing site-wide disclosure`);
  }
}

const home = readFileSync(join(root, 'index.html'), 'utf8');
const homeCanonical = /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i.exec(home)?.[1];
if (homeCanonical !== origin) failures.push('index.html: missing or incorrect homepage canonical URL');

const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
if (urls.length === 0 || urls.some((url) => !url.startsWith(origin))) {
  failures.push('sitemap.xml: expected only URLs on the published JEWEL path');
}
if (new Set(urls).size !== urls.length) failures.push('sitemap.xml: duplicate page URL');

for (const failure of failures) console.error(failure);
console.log(`Checked ${fileCount} public files and ${urls.length} sitemap entries. Failures: ${failures.length}.`);
if (failures.length) process.exitCode = 1;
