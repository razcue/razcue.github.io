import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  conversationMessage,
  parseReply,
  plainReply,
} from '../src/utils/chat-text.ts';

const links = (reply) =>
  parseReply(reply).filter((segment) => typeof segment !== 'string');

// ZOMBIES: Zero, One, Many, Boundaries, Interface, Exceptions
describe('chat-text', () => {
  it('Zero: a reply without addresses stays as it is', () => {
    assert.deepEqual(parseReply('Rayko works with Vue.'), [
      'Rayko works with Vue.',
    ]);
    assert.deepEqual(parseReply(''), []);
  });

  it('One: a Markdown link keeps its short text', () => {
    assert.deepEqual(parseReply('See [GitHub](https://github.com/razcue).'), [
      'See ',
      { text: 'GitHub', href: 'https://github.com/razcue' },
      '.',
    ]);
  });

  it('Many: the reply that used to overflow gets five short links', () => {
    const reply =
      'You can reach Rayko directly at razcue@yandex.com or by phone +53 5476‑1244. Follow his projects and updates on: - GitHub: https://github.com/razcue - dev.to: https://dev.to/razcue - Bluesky: https://bsky.app/profile/razcue.bsky.social Feel free to message him!';
    assert.deepEqual(links(reply), [
      { text: 'razcue@yandex.com', href: 'mailto:razcue@yandex.com' },
      { text: '+53 5476‑1244', href: 'tel:+5354761244' },
      { text: 'GitHub', href: 'https://github.com/razcue' },
      { text: 'dev.to', href: 'https://dev.to/razcue' },
      {
        text: 'Bluesky',
        href: 'https://bsky.app/profile/razcue.bsky.social',
      },
    ]);
    assert.match(plainReply(reply), /on: - GitHub - dev\.to - Bluesky Feel/);
  });

  it('One: an Instagram address is recognised', () => {
    assert.deepEqual(links('https://www.instagram.com/razcue.dev/'), [
      { text: 'Instagram', href: 'https://www.instagram.com/razcue.dev/' },
    ]);
  });

  it('Many: a label that repeats its link is dropped', () => {
    const reply =
      'Profiles:\n- GitHub: [GitHub](https://github.com/razcue)\n- **dev.to**: [dev.to](https://dev.to/razcue)\n- Bluesky – [Bluesky](https://bsky.app/profile/razcue.bsky.social)';
    assert.equal(plainReply(reply), 'Profiles:\n- GitHub\n- dev.to\n- Bluesky');
  });

  it('Boundaries: a label that says something else stays', () => {
    assert.equal(
      plainReply('Email: a@b.co, code: https://github.com/razcue'),
      'Email: a@b.co, code: GitHub'
    );
    assert.equal(
      plainReply('MyGitHub: https://github.com/razcue'),
      'MyGitHub: GitHub'
    );
    assert.equal(plainReply(': https://dev.to/razcue'), ': dev.to');
  });

  it('Boundaries: punctuation after an address is not part of it', () => {
    assert.deepEqual(parseReply('Visit https://dev.to/razcue, or not.'), [
      'Visit ',
      { text: 'dev.to', href: 'https://dev.to/razcue' },
      ', or not.',
    ]);
    assert.deepEqual(links('**https://dev.to/razcue**'), [
      { text: 'dev.to', href: 'https://dev.to/razcue' },
    ]);
  });

  it('Boundaries: years and results are not phone numbers', () => {
    assert.deepEqual(links('From 2018 to 2026, +38% traffic, LCP 1.4s'), []);
  });

  it('Interface: an email or phone link can have its own text', () => {
    assert.deepEqual(
      links('[Email](mailto:a@b.co) or [phone](tel:+53-5476-1244)'),
      [
        { text: 'Email', href: 'mailto:a@b.co' },
        { text: 'phone', href: 'tel:+5354761244' },
      ]
    );
  });

  it('Exceptions: unsafe links stay as text, unknown sites show their name', () => {
    assert.deepEqual(links('[Click](javascript:alert) [Home](/es/)'), []);
    assert.deepEqual(links('[GitHub](https://example.com/very/long)'), [
      { text: 'example.com', href: 'https://example.com/very/long' },
    ]);
  });

  it('Interface: a conversation becomes a message, newest turns first kept', () => {
    const labels = { intro: 'Hi', visitor: 'Me', assistant: 'Assistant' };
    const chat = [
      { role: 'user', content: 'Old question' },
      { role: 'assistant', content: 'See [GitHub](https://github.com/razcue)' },
    ];
    assert.equal(
      conversationMessage(chat, labels),
      'Hi\n\nMe: Old question\n\nAssistant: See GitHub'
    );
    assert.equal(
      conversationMessage(chat, labels, 30),
      'Hi\n\nAssistant: See GitHub'
    );
  });
});
