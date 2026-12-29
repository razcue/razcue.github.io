import { useState, useEffect, useRef } from 'preact/compat';
import { useToastStore } from '../stores/toast';
import type { Messages } from '../utils/i18n';
import type { Locale } from '../utils/locale';
import ChatWidget from './ChatWidget';

interface ChatWithToastProps {
  locale: Locale;
  t: Messages<'a11y' | 'chat'>;
}

export default function ChatWithToast({ locale, t }: ChatWithToastProps) {
  const {
    activeToast,
    activeDialog,
    openChatDialog,
    dismissToast,
    closeDialog,
  } = useToastStore();
  const isToastVisible = activeToast === 'chat';
  const isDialogVisible = activeDialog === 'chat';
  const [mounted, setMounted] = useState(false);
  // Mount the dialog on first open, then keep it (and the conversation)
  const [hasOpened, setHasOpened] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isDialogVisible) setHasOpened(true);
  }, [isDialogVisible]);

  // Close the popover when the user clicks anywhere outside it
  useEffect(() => {
    if (!isDialogVisible) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) closeDialog();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isDialogVisible]);

  if (!mounted) return null;

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (isDialogVisible ? closeDialog() : openChatDialog())}
        className="text-text-secondary hover:text-accent transition-colors cursor-pointer"
        aria-label={t.a11y.openChat}
        aria-haspopup="dialog"
        aria-expanded={isDialogVisible}
      >
        <i className="i-tabler-message w-6 h-6" aria-hidden="true" />
      </button>

      {/* Backdrop for the small-screen modal sheet */}
      {isDialogVisible && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-bg/80 backdrop-blur-md"
          aria-hidden="true"
          data-chat-container
          onClick={closeDialog}
        />
      )}

      {(hasOpened || isDialogVisible) && (
        <ChatWidget
          open={isDialogVisible}
          onClose={closeDialog}
          returnFocusRef={buttonRef}
          locale={locale}
          t={t}
        />
      )}

      {isToastVisible && !isDialogVisible && (
        <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 z-40 popover-in">
          <div className="relative bg-surface border border-surface p-4 rounded-xl shadow-xl w-64">
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-px bg-accent"
              style={{
                width: '10px',
                height: '10px',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                borderRight: '1px solid rgba(255,255,255,0.1)',
                transform: 'translateX(50%) rotate(45deg)',
                boxShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              }}
            />
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <p className="text-text text-sm">{t.chat.toastMessage}</p>
                <div className="flex flex-col gap-2 mt-3 w-full">
                  <button
                    type="button"
                    onClick={openChatDialog}
                    className="flex-1 px-3 py-1.5 bg-accent text-surface text-xs font-medium rounded-lg hover:bg-accent/90 transition-colors cursor-pointer"
                  >
                    {t.chat.chatNow}
                  </button>
                  <button
                    type="button"
                    onClick={dismissToast}
                    className="flex-1 px-3 py-1.5 text-text-secondary text-xs hover:text-text transition-colors cursor-pointer border border-accent rounded-lg"
                  >
                    {t.chat.maybeLater}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                className="text-text-secondary hover:text-text transition-colors cursor-pointer"
                aria-label={t.a11y.dismiss}
              >
                <i className="i-tabler-x text-lg" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
