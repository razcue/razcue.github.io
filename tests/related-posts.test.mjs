import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { relatedPosts } from '../src/utils/related-posts.ts';

const post = (slug, tags, day) => ({
  slug,
  tags,
  pubDate: `2026-01-${day}T00:00:00.000Z`,
});
const slugs = (current, posts, limit) =>
  relatedPosts(current, posts, limit).map(({ slug }) => slug);

// ZOMBIES: Zero, One, Many, Boundaries, Simple
describe('related-posts', () => {
  const current = post('current', ['astro', 'performance'], '10');

  it('Zero: the only article has nothing related', () => {
    assert.deepEqual(slugs(current, []), []);
    assert.deepEqual(slugs(current, [current]), []);
  });

  it('One: without shared tags, the newest articles fill the list', () => {
    const posts = [
      post('old', ['ai'], '01'),
      current,
      post('new', ['ai'], '20'),
      post('mid', [], '15'),
    ];
    assert.deepEqual(slugs(current, posts), ['new', 'mid']);
  });

  it('Many: more shared tags win over a newer date', () => {
    const posts = [
      post('newest', ['ai'], '28'),
      post('one-tag', ['astro'], '05'),
      post('two-tags', ['performance', 'astro'], '01'),
    ];
    assert.deepEqual(slugs(current, posts), ['two-tags', 'one-tag']);
  });

  it('Boundaries: respects the limit and leaves the list as it was', () => {
    const posts = [post('a', [], '01'), post('b', [], '02')];
    assert.deepEqual(slugs(current, posts, 1), ['b']);
    assert.deepEqual(
      posts.map(({ slug }) => slug),
      ['a', 'b']
    );
  });

  it('Boundaries: a tag repeated in one article counts once', () => {
    const posts = [
      post('repeated', ['astro', 'astro'], '01'),
      post('newer', ['astro'], '02'),
    ];
    assert.deepEqual(slugs(current, posts), ['newer', 'repeated']);
  });
});
