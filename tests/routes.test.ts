import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import DocumentList from '../src/components/DocumentList.astro';
import { parse } from 'yaml';

const read = (p: string) => readFileSync(p, 'utf8');

describe('built site', () => {
  test('home page is built from the page with permalink "/"', () => {
    const title = parse(read('src/content/pages/home.md').split('---')[1]).title as string;
    expect(read('dist/index.html')).toContain(title.replace(/&/g, '&amp;'));
  });
  test('the page at "/" always gets the home layout, whatever its front matter says', () => {
    expect(read('dist/index.html')).toContain('class="hero"');
    expect(read('dist/index.html')).toContain('class="cards"');
  });
  test('the labels page still shows the FCC table', () => {
    expect(read('dist/plans/broadband-labels/index.html')).toContain('Machine-readable labels');
  });
  test('documents page lists Policies before Phone before Customer Forms', () => {
    const html = read('dist/documents/index.html');
    // Only the categories that currently have documents appear; check their order.
    const at = ['Policies', 'Phone', 'Customer Forms'].map((c) => html.indexOf(`>${c}</h2>`)).filter((i) => i > -1);
    expect(at.length).toBeGreaterThan(0);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });
  test('404 page exists', () => {
    expect(existsSync('dist/404.html')).toBe(true);
  });
  test('sitemap lists pages and skips 404', () => {
    const sm = read('dist/sitemap-0.xml');
    expect(sm).toContain('<loc>https://www.lymefiber.net/</loc>');
    expect(sm).toContain('https://www.lymefiber.net/documents/');
    expect(sm).not.toContain('404');
  });
  test('robots.txt points at the sitemap and hides /admin/', () => {
    const r = read('dist/robots.txt');
    expect(r).toContain('Sitemap: https://www.lymefiber.net/sitemap-index.xml');
    expect(r).toContain('Disallow: /admin/');
  });
  test('no unreplaced tokens in output', () => {
    expect(read('dist/index.html')).not.toMatch(/\{\{|%7B%7B/);
  });
});

describe('<DocumentList>', () => {
  test('omits entries whose file does not exist', async () => {
    const real = `/documents/${readdirSync('public/documents').find((f) => f.endsWith('.pdf'))}`;
    const html = await (await AstroContainer.create()).renderToString(DocumentList, {
      props: {
        docs: [
          { title: 'Real', description: '', file: real, category: 'Customer Forms', updated: '2020-11-01' },
          { title: 'Ghost', description: '', file: '/documents/nope.pdf', category: 'Policies', updated: '2020-01-01' },
        ],
      },
    });
    expect(html).toContain('Real');
    expect(html).not.toContain('Ghost');
    expect(html).toMatch(/PDF · \d+ KB · Updated Nov 2020/);
  });
});
