import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const origin = 'https://maxmoneysix-dev.github.io/jewel-live-funnel/';
const disclosure = 'As an Amazon Associate I earn from qualifying purchases.';
const bannedMedia = /media-amazon\.com|ssl-images-amazon\.com|images-na\.ssl-images-amazon\.com/i;
const affiliateTag = 'maxmoneysix-20';
function validAffiliateUrl(value) {
  try {
    const url = new URL(value.replace(/&amp;/gi, '&'));
    const tags = url.searchParams.getAll('tag');
    return url.protocol === 'https:' &&
      url.hostname === 'www.amazon.com' &&
      !url.username && !url.password && !url.port &&
      /^\/dp\/[A-Z0-9]{10}\/?$/.test(url.pathname) &&
      tags.length === 1 && tags[0] === affiliateTag &&
      [...url.searchParams.keys()].length === 1 &&
      !url.hash;
  } catch {
    return false;
  }
}
const failures = [];
const assetNames = ['site.js', 'max-advisor.js'];
const assetVersions = new Map(assetNames.map((name) => {
  const source = readFileSync(join(root, 'assets', name), 'utf8').replace(/\r\n/g, '\n');
  const version = createHash('sha256').update(source).digest('hex').slice(0, 12);
  return [name, version];
}));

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
  if (file.endsWith('.html')) {
    const markup = source.replace(/<script[\s\S]*?<\/script>/gi, '');
    if (markup.includes('$')) failures.push(`${path}: dollar sign in HTML`);
    if (bannedMedia.test(markup)) failures.push(`${path}: banned image host in HTML`);
    if (!markup.includes(disclosure)) failures.push(`${path}: missing site-wide disclosure`);
    for (const match of markup.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)) {
      const href = match[1];
      if (/(?:amazon\.com|amzn\.to|amzn\.eu|a\.co\/)/i.test(href)) {
        if (!validAffiliateUrl(href)) {
          failures.push(`${path}: unverified Amazon destination: ${href}`);
        }
      }
    }
    for (const match of source.matchAll(/<script\s+src=["']\/jewel-live-funnel\/assets\/(site\.js|max-advisor\.js)(?:\?v=([^"']+))?["']/gi)) {
      const expected = assetVersions.get(match[1]);
      if (match[2] !== expected) {
        failures.push(`${path}: set the ${match[1]} cache version to ${expected}`);
      }
    }
  }
}

const home = readFileSync(join(root, 'index.html'), 'utf8');
const expectedBuilder = 'var amazonUrl = "https://www.amazon.com/dp/" + encodeURIComponent(p.asin) + "/?tag=maxmoneysix-20";';
if (!home.includes(expectedBuilder)) {
  failures.push('index.html: affiliate URL builder changed; verify attribution before release');
}
if (home.includes('direct, untagged Amazon URLs')) {
  failures.push('index.html: obsolete pre-monetization runtime assertion');
}
const homeCanonical = /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i.exec(home)?.[1];
if (homeCanonical !== origin) failures.push('index.html: missing or incorrect homepage canonical URL');

const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
if (urls.length === 0 || urls.some((url) => !url.startsWith(origin))) {
  failures.push('sitemap.xml: expected only URLs on the published JEWEL path');
}
if (new Set(urls).size !== urls.length) failures.push('sitemap.xml: duplicate page URL');
for (const url of urls) {
  const pathname = new URL(url).pathname;
  let rel = pathname.replace(/^\/jewel-live-funnel\/?/, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  if (!existsSync(join(root, rel))) failures.push(`sitemap.xml: referenced file does not exist: ${rel}`);
}

for (const failure of failures) console.error(failure);
console.log(`Checked ${fileCount} public files and ${urls.length} sitemap entries. Failures: ${failures.length}.`);
if (failures.length) process.exitCode = 1;
