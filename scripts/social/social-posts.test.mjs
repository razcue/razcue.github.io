import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parsePost, planCaptions, planImages } from './social-posts.mjs';
import { amount, renderSlide, rich } from './templates.mjs';

const carousel = (steps) => `
template: carousel
sizes: [portrait]
es:
  title: Título
  steps:
${Array.from({ length: steps }, (_, i) => `    - title: Paso ${i + 1}`).join('\n')}
  closing: { title: Fin }
`;

// ZOMBIES: Zero, One, Many, Boundaries, Interface, Exceptions
describe('social-posts', () => {
  it('Zero: an empty file asks for a template', () => {
    assert.throws(() => parsePost(''), /template: use one of article/);
  });

  it('One: a single image has no slide number in its name', () => {
    const post = parsePost(
      '{template: article, sizes: [story], en: {title: A}}'
    );
    assert.deepEqual(
      planImages('my-post', post).map(({ file }) => file),
      ['my-post-en-story.png']
    );
  });

  it('Many: a carousel has a cover, its steps and a closing slide', () => {
    const images = planImages('tips', parsePost(carousel(5)));
    assert.equal(images.length, 7);
    assert.equal(images[0].file, 'tips-es-portrait-01.png');
    assert.equal(images[0].slide.kind, 'cover');
    assert.equal(images[5].slide.number, 5);
    assert.equal(images[6].slide.kind, 'closing');
  });

  it('Many: both languages and every default size are planned', () => {
    const post = parsePost(
      '{template: feature, en: {title: A}, es: {title: B}}'
    );
    assert.equal(planImages('new', post).length, 6);
  });

  it('Boundaries: a carousel takes 8 steps and refuses 9', () => {
    assert.equal(planImages('tips', parsePost(carousel(8))).length, 10);
    assert.throws(() => parsePost(carousel(9)), /at most 8, there are 9/);
  });

  it('Many: each network gets its own caption file', () => {
    const post = parsePost(
      '{template: article, es: {title: A, caption: {instagram: Uno, bluesky: Dos}}}'
    );
    assert.deepEqual(planCaptions('tip', post), [
      { file: 'tip-es-instagram.txt', text: 'Uno\n' },
      { file: 'tip-es-bluesky.txt', text: 'Dos\n' },
    ]);
  });

  it('Boundaries: a Bluesky caption takes 300 characters and refuses 301', () => {
    const post = (length) =>
      `{template: article, en: {title: A, caption: {bluesky: ${'a'.repeat(length)}}}}`;
    assert.doesNotThrow(() => parsePost(post(300)));
    assert.throws(
      () => parsePost(post(301)),
      /301 characters, the limit is 300/
    );
  });

  it('Exceptions: a caption without a network is refused', () => {
    assert.throws(
      () => parsePost('{template: article, en: {title: A, caption: Hello}}'),
      /write one per network/
    );
  });

  it('Interface: text is escaped and *asterisks* highlight', () => {
    assert.equal(rich('<b> & *yes*'), '&lt;b&gt; &amp; <em>yes</em>');
  });

  it('Interface: amounts are read with a point or a comma', () => {
    assert.equal(amount('3.2 s'), 3.2);
    assert.equal(amount('1,4 s'), 1.4);
    assert.equal(amount('slow'), null);
  });

  it('Interface: the bars are drawn to scale', () => {
    const html = renderSlide({
      template: 'before-after',
      locale: 'en',
      size: 'portrait',
      slide: {
        kind: 'before-after',
        title: 'T',
        metric: 'M',
        before: '4 s',
        after: '1 s',
        page: 1,
        pages: 1,
      },
    });
    assert.match(html, /width:100%/);
    assert.match(html, /width:25%/);
  });

  it('Exceptions: every problem in a file is listed at once', () => {
    assert.throws(
      () =>
        parsePost('{template: before-after, sizes: [huge], en: {title: A}}'),
      (error) =>
        ['"huge"', 'en.metric', 'en.before', 'en.after'].every((part) =>
          error.message.includes(part)
        )
    );
  });
});
