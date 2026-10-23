// Section-by-section scrolling for the homepage's main column.
//
// One wheel gesture, swipe or paging key moves exactly one section. A trackpad
// swipe and its inertia count as one gesture, and a mouse moves one section
// per notch (or per fast spin). Native scrolling is kept where paging would get
// in the way:
// - inside a section taller than the screen, until its top or bottom edge is
//   reached (otherwise the rest of that section can't be read);
// - inside other scrollable areas and form fields, such as the chat;
// - for pinch-zoom, horizontal scrolling and modified keys.
// With "reduce motion" set, sections change instantly instead of animating.

const GESTURE_GAP_MS = 180; // a pause this long starts a new wheel gesture
const WHEEL_THRESHOLD = 30; // px of wheel movement before a gesture pages
const SWIPE_MIN_PX = 50;
const SWIPE_MAX_MS = 600;
// Sections this much taller than the screen (usually just padding) still page
const EDGE_TOLERANCE_PX = 24;

type Direction = 1 | -1;

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isFormField = (el: Element | null) =>
  !!el?.closest('input, textarea, select, [contenteditable="true"]');

export function initSectionPaging(): void {
  const container = document.getElementById('main-scroll');
  if (!container) return;
  const scroller: HTMLElement = container;
  const sections = Array.from(scroller.querySelectorAll('section'));
  if (sections.length === 0) return;

  let animating = false;
  let animationTimer: ReturnType<typeof setTimeout> | undefined;

  const offsetOf = (section: HTMLElement) =>
    section.getBoundingClientRect().top -
    scroller.getBoundingClientRect().top +
    scroller.scrollTop;

  const currentIndex = () => {
    let nearest = 0;
    let minDistance = Infinity;
    sections.forEach((section, i) => {
      const distance = Math.abs(offsetOf(section) - scroller.scrollTop);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = i;
      }
    });
    return nearest;
  };

  // True while the current section still has content to scroll through in
  // this direction, i.e. it's taller than the screen and an edge isn't reached
  const canScrollWithinSection = (direction: Direction) => {
    const section = sections[currentIndex()];
    const rect = section.getBoundingClientRect();
    const view = scroller.getBoundingClientRect();
    return direction === 1
      ? rect.bottom > view.bottom + EDGE_TOLERANCE_PX
      : rect.top < view.top - EDGE_TOLERANCE_PX;
  };

  // True if the event started inside another scrollable area (the chat, a
  // textarea, ...) that can still scroll in this direction
  const insideOtherScroller = (
    target: EventTarget | null,
    direction: Direction
  ) => {
    let el = target instanceof Element ? target : null;
    while (el && el !== scroller && el !== document.body) {
      const { overflowY } = getComputedStyle(el);
      if (
        (overflowY === 'auto' || overflowY === 'scroll') &&
        el.scrollHeight > el.clientHeight
      ) {
        const atTop = el.scrollTop <= 0;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if ((direction === 1 && !atBottom) || (direction === -1 && !atTop)) {
          return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  };

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(sections.length - 1, index));
    const instant = reducedMotion();
    animating = true;
    scroller.scrollTo({
      top: offsetOf(sections[clamped]),
      behavior: instant ? 'auto' : 'smooth',
    });
    clearTimeout(animationTimer);
    animationTimer = setTimeout(
      () => {
        animating = false;
      },
      instant ? 50 : 700
    );
  };

  const page = (direction: Direction) => goTo(currentIndex() + direction);

  // Wheel and trackpad
  // Each wheel gesture either pages once or scrolls natively, never both, so a
  // trackpad's inertia can't leak into the next section
  let lastWheelTime = 0;
  let gestureDelta = 0;
  let gestureMode: 'pending' | 'paged' | 'native' = 'pending';

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.deltaY === 0) return;
    const direction: Direction = e.deltaY > 0 ? 1 : -1;
    const now = performance.now();
    if (now - lastWheelTime > GESTURE_GAP_MS) {
      gestureDelta = 0;
      gestureMode = 'pending';
    }
    lastWheelTime = now;

    // Inside the chat: scroll its messages if they can move, otherwise stop
    // the wheel there so it doesn't scroll or page the sections behind it
    if ((e.target as Element | null)?.closest('[data-chat-container]')) {
      if (!insideOtherScroller(e.target, direction)) e.preventDefault();
      return;
    }

    if (
      isFormField(e.target as Element) ||
      insideOtherScroller(e.target, direction)
    ) {
      return;
    }

    if (gestureMode === 'pending' && canScrollWithinSection(direction)) {
      gestureMode = 'native';
    }
    if (gestureMode === 'native') {
      // Scroll the tall section natively; stop at its edge without paging
      if (!canScrollWithinSection(direction)) e.preventDefault();
      return;
    }

    e.preventDefault();
    if (gestureMode === 'paged' || animating) return;

    const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
    gestureDelta += e.deltaY * lines;
    if (Math.abs(gestureDelta) >= WHEEL_THRESHOLD) {
      gestureMode = 'paged';
      page(direction);
    }
  };

  // Keyboard
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as Element | null;
    if (isFormField(target) || target?.closest('[data-chat-container]')) return;

    const onControl = !!target?.closest('button, a, summary, [role="button"]');
    let direction: Direction | 0 = 0;
    let jump: 'start' | 'end' | null = null;
    switch (e.key) {
      case 'ArrowDown':
      case 'PageDown':
        direction = 1;
        break;
      case 'ArrowUp':
      case 'PageUp':
        direction = -1;
        break;
      case ' ':
        // Space activates focused buttons and links; only page elsewhere
        if (onControl) return;
        direction = e.shiftKey ? -1 : 1;
        break;
      case 'Home':
        jump = 'start';
        break;
      case 'End':
        jump = 'end';
        break;
      default:
        return;
    }

    if (jump) {
      e.preventDefault();
      goTo(jump === 'start' ? 0 : sections.length - 1);
      return;
    }
    if (direction && canScrollWithinSection(direction)) return;
    e.preventDefault();
    if (!animating && direction) page(direction);
  };

  // Touch
  let touchStartY = 0;
  let touchStartTime = 0;
  let touchNative = false;

  const onTouchStart = (e: TouchEvent) => {
    touchStartY = e.touches[0].clientY;
    touchStartTime = performance.now();
    touchNative = false;
  };

  const onTouchMove = (e: TouchEvent) => {
    const dy = touchStartY - e.touches[0].clientY;
    if (Math.abs(dy) < 4) return;
    const direction: Direction = dy > 0 ? 1 : -1;
    if (
      touchNative ||
      isFormField(e.target as Element) ||
      insideOtherScroller(e.target, direction) ||
      canScrollWithinSection(direction)
    ) {
      touchNative = true;
      return;
    }
    e.preventDefault();
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchNative || animating) return;
    const dy = touchStartY - e.changedTouches[0].clientY;
    const duration = performance.now() - touchStartTime;
    if (Math.abs(dy) < SWIPE_MIN_PX || duration > SWIPE_MAX_MS) return;
    page(dy > 0 ? 1 : -1);
  };

  // The left column (hero and navigation) also pages the main column
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  scroller.addEventListener('touchstart', onTouchStart, { passive: true });
  scroller.addEventListener('touchmove', onTouchMove, { passive: false });
  scroller.addEventListener('touchend', onTouchEnd, { passive: true });

  // Deep links (/#experience): show that section once the islands render
  const hash = window.location.hash.slice(1);
  const target = hash ? document.getElementById(hash) : null;
  if (target && sections.includes(target as HTMLElement)) {
    setTimeout(() => {
      scroller.scrollTo({
        top: offsetOf(target as HTMLElement),
        behavior: 'auto',
      });
    }, 100);
  }
}
