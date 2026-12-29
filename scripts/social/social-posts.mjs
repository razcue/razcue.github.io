#!/usr/bin/env node
// @name: social-posts
// @summary: Generate the social network images (article, carousel, feature, before/after) from a text file
// @usage: node scripts/social/social-posts.mjs <post>|--all
// @tags: [social]
// @test: social-posts.test.mjs
//
// Reads social/posts/<post>.yaml and writes PNG images and captions, in every
// language and size the file has, to .agent-kit/social/<post>/ (gitignored).
// The fields of each template are described in social/README.md.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { extname, join } from 'node:path';
import { URL, fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { SIZES, TEMPLATES, renderSlide } from './templates.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const POSTS = join(root, 'social/posts');
const OUTPUT = join(root, '.agent-kit/social');
const LOCALES = ['en', 'es'];
// Instagram accepts more, but some of its tools stop at 10
const MAX_SLIDES = 10;
// Longest caption each network takes
const NETWORKS = { instagram: 2200, bluesky: 300, whatsapp: 700 };
const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};
const SCREENS = {
  phone: { width: 390, height: 780, deviceScaleFactor: 2 },
  desktop: { width: 1280, height: 800, deviceScaleFactor: 2 },
};

/** Reads and checks a post file. Throws one error that lists every problem. */
export function parsePost(text) {
  const post = parse(text) ?? {};
  const problems = [];
  const template = TEMPLATES[post.template];
  if (!template) {
    throw new Error(
      `template: use one of ${Object.keys(TEMPLATES).join(', ')}`
    );
  }

  const sizes = post.sizes ?? template.sizes;
  for (const size of sizes) {
    if (!SIZES[size]) {
      problems.push(
        `sizes: "${size}" is not one of ${Object.keys(SIZES).join(', ')}`
      );
    }
  }

  const locales = LOCALES.filter((locale) => post[locale]);
  if (!locales.length) problems.push('add the texts under "en:" or "es:"');
  for (const locale of locales) {
    for (const field of template.required) {
      if (!post[locale][field]) problems.push(`${locale}.${field} is missing`);
    }
    for (const [network, caption] of Object.entries(
      post[locale].caption ?? {}
    )) {
      const limit = NETWORKS[network];
      const length = [...String(caption).trim()].length;
      if (!limit) {
        problems.push(
          `${locale}.caption: write one per network (${Object.keys(NETWORKS).join(', ')})`
        );
        break;
      }
      if (length > limit) {
        problems.push(
          `${locale}.caption.${network}: ${length} characters, the limit is ${limit}`
        );
      }
    }
    const slides = post[locale].steps?.length + 2;
    if (slides > MAX_SLIDES) {
      problems.push(
        `${locale}.steps: at most ${MAX_SLIDES - 2}, there are ${slides - 2}`
      );
    }
  }
  if (problems.length) throw new Error(problems.join('\n  '));
  return { ...post, sizes, locales };
}

/** Every image a post produces: { file, locale, size, slide }. */
export function planImages(name, post) {
  return post.locales.flatMap((locale) => {
    const slides = TEMPLATES[post.template].slides(post[locale]);
    return post.sizes.flatMap((size) =>
      slides.map((slide, index) => ({
        file: [
          name,
          locale,
          size,
          ...(slides.length > 1 ? [String(index + 1).padStart(2, '0')] : []),
        ]
          .join('-')
          .concat('.png'),
        locale,
        size,
        slide: { ...slide, page: index + 1, pages: slides.length },
      }))
    );
  });
}

/** Every caption a post has: { file, text }. */
export function planCaptions(name, post) {
  return post.locales.flatMap((locale) =>
    Object.entries(post[locale].caption ?? {}).map(([network, text]) => ({
      file: `${name}-${locale}-${network}.txt`,
      text: `${text.trim()}\n`,
    }))
  );
}

/** A file in the repo, or a live screenshot when the source is an address. */
async function loadScreen(browser, kind, source) {
  if (/^https?:/.test(source)) {
    const page = await browser.newPage();
    await page.setViewport(SCREENS[kind]);
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: 'dark' },
    ]);
    await page.goto(source, { waitUntil: 'load', timeout: 30000 });
    const image = await page.screenshot({ encoding: 'base64' });
    await page.close();
    return `data:image/png;base64,${image}`;
  }
  const path = join(root, source);
  if (!existsSync(path)) throw new Error(`${kind}: ${source} does not exist`);
  const type = MIME[extname(path).toLowerCase()];
  if (!type) throw new Error(`${kind}: use a png, jpg or webp image`);
  return `data:${type};base64,${readFileSync(path).toString('base64')}`;
}

// Runs in the page: shrinks the text until everything fits, down to 70%
const FIT = `(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((image) => image.decode()));
  const content = document.querySelector('.content');
  const fits = () =>
    content.scrollHeight <= content.clientHeight + 1 &&
    [...document.querySelectorAll('.text, .text *, .metric *')].every(
      (element) => element.scrollWidth <= element.clientWidth + 1 ||
        getComputedStyle(element).display === 'inline'
    );
  for (let scale = 1; scale >= 0.7; scale -= 0.03) {
    document.body.style.setProperty('--fit', scale);
    if (fits()) return true;
  }
  return false;
})()`;

async function generate(browser, name) {
  const path = join(POSTS, `${name}.yaml`);
  if (!existsSync(path)) {
    throw new Error(`social/posts/${name}.yaml does not exist`);
  }
  const post = parsePost(readFileSync(path, 'utf8'));
  const images = planImages(name, post);

  const screens = {};
  for (const kind of Object.keys(SCREENS)) {
    if (post[kind]) screens[kind] = await loadScreen(browser, kind, post[kind]);
  }

  const folder = join(OUTPUT, name);
  mkdirSync(folder, { recursive: true });
  // Files of an earlier version of this post, such as a slide since removed
  for (const file of readdirSync(folder)) {
    if (file.startsWith(`${name}-`) && /\.(png|txt)$/.test(file)) {
      rmSync(join(folder, file));
    }
  }

  const page = await browser.newPage();
  const tooLong = [];
  for (const { file, locale, size, slide } of images) {
    await page.setViewport({ ...SIZES[size], deviceScaleFactor: 1 });
    await page.setContent(
      renderSlide({ template: post.template, locale, size, slide, screens })
    );
    if (!(await page.evaluate(FIT))) tooLong.push(file);
    await page.screenshot({ path: join(folder, file) });
  }
  await page.close();

  for (const { file, text } of planCaptions(name, post)) {
    writeFileSync(join(folder, file), text);
  }
  if (tooLong.length) {
    throw new Error(`the text is too long in ${tooLong.join(', ')}`);
  }
  return images.length;
}

async function main(args) {
  const available = readdirSync(POSTS)
    .filter((file) => file.endsWith('.yaml'))
    .map((file) => file.slice(0, -'.yaml'.length));
  const names = args.includes('--all') ? available : args;
  if (!names.length) {
    console.error(
      `Usage: npm run social -- <post>|--all\nPosts: ${available.join(', ')}`
    );
    process.exitCode = 1;
    return;
  }

  const { default: puppeteer } = await import('puppeteer');
  const browser = await puppeteer.launch({ headless: true });
  try {
    for (const name of names) {
      try {
        const count = await generate(browser, name);
        console.log(`${name}: ${count} images in .agent-kit/social/${name}/`);
      } catch (error) {
        console.error(`${name}:\n  ${error.message}`);
        process.exitCode = 1;
      }
    }
  } finally {
    await browser.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv.slice(2));
}
