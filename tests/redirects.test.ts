import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { renderRedirects, resolve } from '../scripts/lib/redirects.mjs';
import { getSettings } from '../src/lib/data';

const rules = parse(readFileSync('src/data/redirects.yaml', 'utf8')).redirects;
const settings = getSettings();
const txt = renderRedirects(rules, settings);
// Read from settings so editing the sign-up URL in the CMS doesn't break tests.
const signupUrl = settings.signup_url;
const oldUrls = readFileSync('migration/snapshot/old-urls.txt', 'utf8').split('\n').filter(Boolean);

describe('resolve', () => {
  test.each([
    ['/faq/', '/support/faq/'],
    ['/faq', '/support/faq/'],
    ['/2020/11/25/lymefiber-update-november-2020/', '/'],
    ['/wp-content/uploads/2021/08/Phone-LOA.pdf', '/documents/'],
    ['/signupforlymefiberservices/', signupUrl],
    ['/lymefiber-dmca-policy/', '/documents/'],
    ['/wp-content/uploads/2021/08/Lymefiber-DCMA-Policy-232x300.jpg', '/documents/'],
  ])('%s → %s', (from, to) => {
    expect(resolve(from, txt)).toBe(to);
  });

  test('unknown paths do not resolve', () => {
    expect(resolve('/plans/', txt)).toBeNull();
  });

  test('every old WordPress URL resolves', () => {
    const missing = oldUrls.filter((u) => u !== '/' && resolve(u, txt) === null);
    expect(missing).toEqual([]);
  });
});

describe('renderRedirects', () => {
  test('lines are "from to 301" with tokens filled in', () => {
    expect(txt).toContain(`/signupforlymefiberservices/ ${signupUrl} 301`);
    expect(txt).not.toContain('{{');
  });
  test('exact rules come before wildcard rules', () => {
    const lines = txt.trim().split('\n');
    const firstSplat = lines.findIndex((l) => l.includes('*'));
    expect(lines.slice(firstSplat).every((l) => l.includes('*'))).toBe(true);
  });
});

describe('Pages Functions redirect rules', () => {
  test('Functions and build use the same matcher', async () => {
    const { resolve: fnResolve } = await import('../functions/_lib/resolve.js');
    expect(fnResolve).toBe(resolve);
  });

  test('routes file skips build assets but not documents', () => {
    const r = JSON.parse(readFileSync('public/_routes.json', 'utf8'));
    expect(r).toEqual({
      version: 1,
      include: ['/*'],
      exclude: ['/_astro/*', '/fonts/*', '/images/*', '/favicon.svg', '/og-image.png', '/admin/*', '/pagefind/*'],
    });
  });

  test('build writes the redirect rules for Functions, identical to dist/_redirects', async () => {
    const { default: rulesText } = await import('../functions/_lib/rules.generated.js');
    expect(rulesText).toBe(readFileSync('dist/_redirects', 'utf8'));
  });
});
