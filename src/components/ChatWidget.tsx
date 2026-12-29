import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  type FormEvent,
  type RefObject,
} from 'preact/compat';
import type { Messages } from '../utils/i18n';
import {
  conversationMessage,
  parseReply,
  type ChatMessage,
} from '../utils/chat-text';
import { openContactWith } from '../utils/contact-draft';
import { getLocalizedPath, type Locale } from '../utils/locale';

type ChatMessages = Messages<'a11y' | 'chat'>;

interface ChatWidgetProps {
  open: boolean;
  onClose: () => void;
  // Focus goes back here on close (the button that opens the chat)
  returnFocusRef: RefObject<HTMLElement | null>;
  locale: Locale;
  t: ChatMessages;
}

const TITLE_ID = 'chat-dialog-title';
const SCREEN_MARGIN = 16;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The chat dialog. One instance for every screen size: a popover next to the
 * sidebar from lg up, a modal sheet (with the parent's backdrop) below. The
 * parent keeps it mounted after the first open, so closing it doesn't lose
 * the conversation.
 */
export default function ChatWidget({
  open,
  onClose,
  returnFocusRef,
  locale,
  t,
}: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: t.chat.welcomeMessage },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // The popover is centered on the chat button; when that would cut it off,
  // move it back inside the screen (the arrow stays at the button)
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      dialog.style.marginTop = '0px';
      const { top, bottom } = dialog.getBoundingClientRect();
      const isPopover = getComputedStyle(dialog).position === 'absolute';
      const next = !isPopover
        ? 0
        : top < SCREEN_MARGIN
          ? SCREEN_MARGIN - top
          : Math.min(0, window.innerHeight - SCREEN_MARGIN - bottom);
      dialog.style.marginTop = `${next}px`;
      setShift(next);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  // Move focus in on open and back to the chat button on close
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (wasOpen.current) {
      returnFocusRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  // Keep the newest message in view, scrolling only the message list
  // (scrollIntoView would also scroll the page behind the dialog)
  useEffect(() => {
    const list = scrollRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, isLoading, open]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    // Keep Tab inside the dialog
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusable = [
      ...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    ];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input.trim());
  };

  // Opens the contact form with the conversation in it; the visitor reads it
  // over and sends it
  const handleHandoff = () => {
    openContactWith(
      {
        subject: t.chat.handoffSubject,
        message: conversationMessage(messages.slice(1), {
          intro: t.chat.handoffIntro,
          visitor: t.chat.handoffVisitor,
          assistant: t.chat.title,
        }),
      },
      getLocalizedPath('/', locale)
    );
    window.umami?.track('chat-handoff');
    // The form takes the focus, not the chat button
    wasOpen.current = false;
    onClose();
  };

  const send = async (userMessage: string) => {
    if (!userMessage || isLoading) return;

    setInput('');
    // A starter question disappears once it's clicked: keep the focus here
    inputRef.current?.focus();
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const apiBase =
        import.meta.env.PUBLIC_API_URL ||
        'https://razcue-github-io.vercel.app/api/';
      const response = await fetch(`${apiBase}chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(1),
        }),
      });

      if (response.status === 429) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: t.chat.rateLimitedMessage },
        ]);
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get response');

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply },
      ]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: t.chat.errorMessage },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-labelledby={TITLE_ID}
      // section-paging.ts leaves keys and wheel inside this to the dialog
      data-chat-container
      aria-modal="true"
      hidden={!open}
      onKeyDown={handleKeyDown}
      // Modal sheet on small screens (backdrop behind it), popover from lg up
      className="fixed z-50 inset-x-2 top-16 bottom-4 mx-auto max-w-md flex flex-col bg-surface border border-surface rounded-xl shadow-2xl popover-in lg:absolute lg:inset-auto lg:right-full lg:mr-3 lg:top-1/2 lg:-translate-y-1/2 lg:w-96 lg:h-[500px] lg:max-h-[calc(100dvh-2rem)] lg:max-w-none"
      style={{ marginTop: `${shift}px` }}
    >
      {/* Arrow pointing at the chat button (popover only) */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute right-0 w-3 h-3 bg-accent"
        style={{
          top: `calc(50% - ${shift}px)`,
          transform: 'translate(50%, -50%) rotate(45deg)',
          boxShadow: '3px 3px 6px rgba(0,0,0,0.3)',
        }}
      />

      <div className="relative flex flex-col h-full overflow-hidden rounded-xl">
        {/* Header */}
        <div className="flex-shrink-0 p-4 bg-accent text-surface flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full bg-surface/20 flex items-center justify-center"
              aria-hidden="true"
            >
              <i className="i-tabler-robot text-lg" />
            </div>
            <div>
              <h2 id={TITLE_ID} className="font-semibold text-sm">
                {t.chat.title}
              </h2>
              <p className="text-xs text-surface/70">{t.chat.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 w-8 h-8 hover:bg-surface/20 rounded-lg transition-colors cursor-pointer"
            aria-label={t.chat.closeChat}
          >
            <i className="i-tabler-x text-lg" aria-hidden="true" />
          </button>
        </div>

        {/* Messages: a live log, so screen readers announce each reply */}
        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="flex-1 overflow-y-auto p-4 mr-2.5 mt-2 space-y-4 chat-scroll"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm whitespace-pre-line [overflow-wrap:anywhere] ${msg.role === 'user' ? 'bg-accent text-surface rounded-br-md' : 'bg-bg text-text rounded-bl-md'}`}
              >
                {msg.role === 'user'
                  ? msg.content
                  : parseReply(msg.content).map((segment, j) =>
                      typeof segment === 'string' ? (
                        segment
                      ) : (
                        <a
                          key={j}
                          href={segment.href}
                          {...(segment.href.startsWith('http') && {
                            target: '_blank',
                            rel: 'noopener noreferrer',
                          })}
                          className="text-accent font-medium underline underline-offset-2 hover:no-underline"
                        >
                          {segment.text}
                        </a>
                      )
                    )}
              </div>
            </div>
          ))}
          {messages.length === 1 && (
            <ul className="flex flex-col items-start gap-2">
              {t.chat.starters.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => send(question)}
                    className="px-4 py-2 text-left text-sm text-accent border border-accent rounded-2xl hover:bg-accent/10 transition-colors cursor-pointer"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-bg text-text px-4 py-2 rounded-2xl rounded-bl-md">
                <span className="sr-only">{t.chat.typing}</span>
                <div className="flex gap-1" aria-hidden="true">
                  <span className="w-2 h-2 bg-text/40 rounded-full motion-safe:animate-bounce" />
                  <span
                    className="w-2 h-2 bg-text/40 rounded-full motion-safe:animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="w-2 h-2 bg-text/40 rounded-full motion-safe:animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input: never disabled, so focus stays put while a reply loads */}
        <form
          onSubmit={handleSubmit}
          className="flex-shrink-0 p-4 border-t border-surface"
        >
          {messages.length > 2 && !isLoading && (
            <button
              type="button"
              onClick={handleHandoff}
              className="flex items-center gap-2 mb-3 text-sm font-medium text-accent hover:underline cursor-pointer"
            >
              <i className="i-tabler-mail-forward text-lg" aria-hidden="true" />
              {t.chat.handoff}
            </button>
          )}
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.currentTarget.value)}
              placeholder={t.chat.placeholder}
              aria-label={t.a11y.chatInput}
              maxLength={1000}
              autoComplete="off"
              enterKeyHint="send"
              className="flex-1 min-w-0 px-4 py-2 bg-bg border border-text-secondary rounded-full text-text text-sm placeholder-text-secondary focus:outline-none focus:border-transparent focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-2 w-10 h-10 cursor-pointer bg-accent text-surface rounded-full hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={t.a11y.sendMessage}
            >
              <i className="i-tabler-send text-lg" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
