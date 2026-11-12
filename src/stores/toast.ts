import { useSyncExternalStore } from 'preact/compat';

type ToastType = 'download' | 'chat' | null;

interface ToastState {
  activeToast: ToastType;
  activeDialog: 'chat' | null;
  showDownloadToast: () => void;
  showChatToast: () => void;
  dismissToast: () => void;
  openChatDialog: () => void;
  closeDialog: () => void;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

// A minimal shared store (the API zustand's `create` gave us): one state
// object, partial updates, and a hook that re-renders its subscribers.
type SetState = (partial: Partial<ToastState>) => void;

function createStore(
  init: (set: SetState, get: () => ToastState) => ToastState
) {
  const listeners = new Set<() => void>();
  let state: ToastState;
  const get = () => state;
  const set: SetState = (partial) => {
    state = { ...state, ...partial };
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  state = init(set, get);
  return () => useSyncExternalStore(subscribe, get, get);
}

export const useToastStore = createStore((set, get) => {
  let intervalId: ReturnType<typeof setInterval> | null = null;

  const checkAndShowToast = () => {
    const now = Date.now();
    const downloadDismissed = localStorage.getItem('downloadToastDismissed');
    const chatDismissed = localStorage.getItem('chatToastDismissed');
    const { activeToast, activeDialog } = get();

    if (activeDialog || activeToast) return;

    const downloadTime = downloadDismissed
      ? now - parseInt(downloadDismissed)
      : ONE_HOUR_MS + 1;
    const chatTime = chatDismissed
      ? now - parseInt(chatDismissed)
      : ONE_HOUR_MS + 1;

    if (!downloadDismissed || downloadTime > ONE_HOUR_MS) {
      set({ activeToast: 'download' });
      return;
    }

    if (!chatDismissed || chatTime > ONE_HOUR_MS) {
      set({ activeToast: 'chat' });
    }
  };

  const startInterval = () => {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(checkAndShowToast, 5000);
  };

  if (typeof window !== 'undefined') {
    setTimeout(startInterval, 2000);
  }

  return {
    activeToast: null,
    activeDialog: null,

    showDownloadToast: () => {
      set({ activeToast: 'download' });
    },

    showChatToast: () => {
      set({ activeToast: 'chat' });
    },

    dismissToast: () => {
      const { activeToast } = get();
      if (activeToast === 'download') {
        localStorage.setItem('downloadToastDismissed', Date.now().toString());
      } else if (activeToast === 'chat') {
        localStorage.setItem('chatToastDismissed', Date.now().toString());
      }
      set({ activeToast: null });
    },

    openChatDialog: () => {
      set({ activeDialog: 'chat' });
    },

    closeDialog: () => {
      set({ activeDialog: null });
    },
  };
});
