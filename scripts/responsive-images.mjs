// @summary: Generate the smaller hero and avatar image variants used in srcset
// @usage: node scripts/responsive-images.mjs
//
// Generates the smaller image variants the site serves through srcset:
//   public/blog-images/{slug}-hero.webp -> {slug}-hero-{640,960}.webp
//   public/profile-pic.png              -> profile-pic-{96,192}.webp
// Runs before every build (npm "prebuild") and skips variants that are newer
// than their source, so adding a new article needs no extra step.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../public/', import.meta.url));

// Keep in sync with heroSrcSet() in src/components/blog/types.ts
const HERO_WIDTHS = [640, 960];
const PROFILE_WIDTHS = [96, 192];

const jobs = readdirSync(join(root, 'blog-images'))
  .filter((file) => file.endsWith('-hero.webp'))
  .flatMap((file) =>
    HERO_WIDTHS.map((width) => ({
      src: join(root, 'blog-images', file),
      out: join(
        root,
        'blog-images',
        file.replace('-hero.webp', `-hero-${width}.webp`)
      ),
      width,
    }))
  );
for (const width of PROFILE_WIDTHS) {
  jobs.push({
    src: join(root, 'profile-pic.png'),
    out: join(root, `profile-pic-${width}.webp`),
    width,
  });
}

const isFresh = ({ src, out }) =>
  existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;

for (const job of jobs.filter((job) => !isFresh(job))) {
  await sharp(job.src)
    .resize({ width: job.width })
    .webp({ quality: 80 })
    .toFile(job.out);
  console.log(`responsive-images: wrote ${job.out.replace(root, 'public/')}`);
}
