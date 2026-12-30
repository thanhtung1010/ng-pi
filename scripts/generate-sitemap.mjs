import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const routesFile = path.join(rootDir, 'projects/docs/src/app/app.routes.ts');
const publicDir = path.join(rootDir, 'projects/docs/public');

const rawSiteUrl = process.env.SITE_URL || 'https://ng-pi.tfe.id.vn';
const siteUrl = rawSiteUrl.replace(/\/+$/, '');
const lastmod = new Date().toISOString().slice(0, 10);

const routesContent = fs.readFileSync(routesFile, 'utf8');
const redirectPaths = new Set(
    [...routesContent.matchAll(/path:\s*'([^']*)'\s*,\s*redirectTo:/g)].map((m) => m[1])
);
const pathMatches = [...routesContent.matchAll(/path:\s*'([^']*)'/g)]
    .map((m) => m[1])
    .filter((routePath) => routePath !== '**' && routePath !== '404' && !redirectPaths.has(routePath));

const uniqueRoutes = [...new Set(pathMatches)];

function getPriority(routePath) {
    if (routePath === '') return '1.0';
    if (
        routePath === 'docs/overview' ||
        routePath === 'docs/getting-started' ||
        routePath === 'docs/theme-studio' ||
        routePath === 'docs/blocks'
    ) {
        return '0.9';
    }
    return '0.8';
}

function getChangeFreq(routePath) {
    if (routePath === '' || routePath.startsWith('docs/')) return 'weekly';
    return 'monthly';
}

const urlEntries = uniqueRoutes
    .map((routePath) => {
        const loc = routePath === '' ? `${siteUrl}/` : `${siteUrl}/${routePath}`;
        return [
            '    <url>',
            `        <loc>${loc}</loc>`,
            `        <lastmod>${lastmod}</lastmod>`,
            `        <changefreq>${getChangeFreq(routePath)}</changefreq>`,
            `        <priority>${getPriority(routePath)}</priority>`,
            '    </url>',
        ].join('\n');
    })
    .join('\n');

const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlEntries,
    '</urlset>',
    '',
].join('\n');

const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    '# Google Search & AI Crawlers',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    '# AI Search & Assistant Crawlers',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Claude-Web',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
    `Agentmap: ${siteUrl}/.well-known/ard.json`,
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
].join('\n');

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(`Generated sitemap.xml (${uniqueRoutes.length} routes) and robots.txt for ${siteUrl}`);
