// Hands a message from the chat to the contact form. It goes through this
// tab's storage, not the address, so it never reaches the browser history or
// the visitor statistics.
export interface ContactDraft {
  subject: string;
  message: string;
}

const KEY = 'contact-draft';
export const DRAFT_EVENT = 'contact-draft';

export function openContactWith(draft: ContactDraft, homePath: string): void {
  sessionStorage.setItem(KEY, JSON.stringify(draft));
  const contact = document.getElementById('contact');
  if (!contact) {
    window.location.href = `${homePath}#contact`;
    return;
  }
  window.dispatchEvent(new Event(DRAFT_EVENT));
  contact.scrollIntoView();
}

/** Reads the draft once: a reload starts with an empty form. */
export function takeContactDraft(): ContactDraft | null {
  const draft = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return draft ? JSON.parse(draft) : null;
}
