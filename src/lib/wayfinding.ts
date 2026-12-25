interface HeadingEntry {
  id: string;
  label: string;
  el: HTMLElement;
}

let initialized = false;
let ticking = false;
let lastActiveId = '';
let lastManualTocInput = 0;
let pendingOptions: { isInitial?: boolean; forceTocCheck?: boolean } = {};

const MANUAL_TOC_COOLDOWN_MS = 1800;

const ACTIVE_SIDEBAR_CLASSES = ['border-brand', 'text-ink', 'font-semibold'];
const INACTIVE_SIDEBAR_CLASSES = ['border-transparent', 'text-slate-600', 'font-medium'];

const ACTIVE_MOBILE_CLASSES = ['bg-rose-50/80', 'text-brand', 'font-bold'];
const INACTIVE_MOBILE_CLASSES = ['text-ink-muted', 'font-medium'];

function keepLinkVisibleInAside(
  aside: HTMLElement | null,
  activeLink: HTMLAnchorElement | null,
  isInitial = false,
): void {
  if (!aside || !activeLink || aside.scrollHeight <= aside.clientHeight) {
    return;
  }

  const cRect = aside.getBoundingClientRect();
  const aRect = activeLink.getBoundingClientRect();
  if (cRect.height === 0 || aRect.height === 0) {
    return;
  }

  const padding = 28;
  const isAbove = aRect.top < cRect.top + padding;
  const isBelow = aRect.bottom > cRect.bottom - padding;
  if (!isAbove && !isBelow) {
    return;
  }

  const itemTopInScroll = aRect.top - cRect.top + aside.scrollTop;
  const fitsWithPadding = aRect.height <= aside.clientHeight - padding * 2;
  const rawTarget = fitsWithPadding
    ? itemTopInScroll - aside.clientHeight / 2 + aRect.height / 2
    : itemTopInScroll - padding;

  const maxScroll = Math.max(0, aside.scrollHeight - aside.clientHeight);
  const targetTop = Math.max(0, Math.min(maxScroll, rawTarget));
  const bigJump = Math.abs(targetTop - aside.scrollTop) > aside.clientHeight * 0.8;
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isInitial || bigJump || prefersReducedMotion || typeof aside.scrollTo !== 'function') {
    aside.scrollTop = targetTop;
  } else {
    aside.scrollTo({
      top: targetTop,
      behavior: 'smooth',
    });
  }
}

export function initGuideWayfinding(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  const progressBars = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#guide-desktop-progress-bar [data-desktop-progress-fill], [data-reading-progress], [data-mobile-toc-progress], [data-sidebar-toc-progress]',
    ),
  );
  const sidebarAside = document.querySelector<HTMLElement>('[data-sidebar-toc-aside]');
  const sidebarScrollEl =
    document.querySelector<HTMLElement>('[data-sidebar-toc-scroll]') || sidebarAside;
  const sidebarLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-sidebar-toc-link]'),
  );
  const mobileLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-mobile-toc-link]'),
  );
  const mobileCounter = document.querySelector<HTMLElement>('[data-mobile-toc-counter]');
  const mobileCurrent = document.querySelector<HTMLElement>('[data-mobile-toc-current]');
  const sidebarCounter = document.querySelector<HTMLElement>('[data-sidebar-toc-counter]');
  const sidebarPct = document.querySelector<HTMLElement>('[data-sidebar-toc-pct]');

  const seenIds = new Set<string>();
  const headings: HeadingEntry[] = [];

  document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]').forEach((link) => {
    const id = link.dataset.tocLink;
    if (!id || seenIds.has(id)) return;
    const el = document.getElementById(id);
    if (!el || el.closest('[data-toc-ignore]')) return;
    seenIds.add(id);
    headings.push({
      id,
      label: (link.dataset.tocLabel || link.textContent || id).trim(),
      el,
    });
  });

  if (sidebarScrollEl) {
    const markManualTocInput = (): void => {
      lastManualTocInput = Date.now();
    };
    sidebarScrollEl.addEventListener('wheel', markManualTocInput, { passive: true });
    sidebarScrollEl.addEventListener('touchstart', markManualTocInput, { passive: true });
    sidebarScrollEl.addEventListener('pointerdown', markManualTocInput, { passive: true });
  }

  const render = (options: { isInitial?: boolean; forceTocCheck?: boolean } = {}): void => {
    ticking = false;
    const isInitial = Boolean(options.isInitial);
    const forceTocCheck = Boolean(options.forceTocCheck);

    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    const pct = Math.round(ratio * 100);
    const scaleVal = `scaleX(${ratio.toFixed(4)})`;

    for (const bar of progressBars) {
      bar.style.transform = scaleVal;
    }

    if (sidebarPct) {
      sidebarPct.textContent = `${pct}%`;
    }

    if (headings.length === 0) return;

    const isDesktop = window.innerWidth >= 1024;
    const activationOffset = isDesktop ? 112 : 140;
    let activeIdx = 0;

    for (let i = 0; i < headings.length; i += 1) {
      const top = headings[i].el.getBoundingClientRect().top;
      if (top <= activationOffset) {
        activeIdx = i;
      }
    }

    if (docHeight > 0 && scrollTop >= docHeight - 24) {
      activeIdx = headings.length - 1;
    }

    const activeEntry = headings[activeIdx];
    const counterText = `${activeIdx + 1}/${headings.length}`;

    if (mobileCounter) {
      mobileCounter.textContent = counterText;
    }
    if (sidebarCounter) {
      sidebarCounter.textContent = counterText;
    }
    if (mobileCurrent) {
      mobileCurrent.textContent = activeEntry.label;
    }

    const changed = activeEntry.id !== lastActiveId;
    let activeSidebarLink: HTMLAnchorElement | null = null;

    if (changed) {
      lastActiveId = activeEntry.id;

      for (const link of sidebarLinks) {
        const isActive = link.dataset.sidebarTocLink === activeEntry.id;
        if (isActive) {
          activeSidebarLink = link;
          link.setAttribute('aria-current', 'location');
          link.classList.remove(...INACTIVE_SIDEBAR_CLASSES);
          link.classList.add(...ACTIVE_SIDEBAR_CLASSES);
        } else {
          link.removeAttribute('aria-current');
          link.classList.remove(...ACTIVE_SIDEBAR_CLASSES);
          link.classList.add(...INACTIVE_SIDEBAR_CLASSES);
        }
      }

      for (const link of mobileLinks) {
        const isActive = link.dataset.mobileTocLink === activeEntry.id;
        if (isActive) {
          link.setAttribute('aria-current', 'location');
          link.classList.remove(...INACTIVE_MOBILE_CLASSES);
          link.classList.add(...ACTIVE_MOBILE_CLASSES);
        } else {
          link.removeAttribute('aria-current');
          link.classList.remove(...ACTIVE_MOBILE_CLASSES);
          link.classList.add(...INACTIVE_MOBILE_CLASSES);
        }
      }
    } else {
      activeSidebarLink =
        sidebarLinks.find((link) => link.dataset.sidebarTocLink === activeEntry.id) ?? null;
    }

    if (isDesktop && (changed || forceTocCheck || isInitial)) {
      const manualRecent = !isInitial && Date.now() - lastManualTocInput < MANUAL_TOC_COOLDOWN_MS;
      if (!manualRecent) {
        keepLinkVisibleInAside(sidebarScrollEl, activeSidebarLink, isInitial);
      }
    }
  };

  const scheduleUpdate = (options: { isInitial?: boolean; forceTocCheck?: boolean } = {}): void => {
    if (options.isInitial) pendingOptions.isInitial = true;
    if (options.forceTocCheck) pendingOptions.forceTocCheck = true;
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const opts = pendingOptions;
      pendingOptions = {};
      render(opts);
    });
  };

  window.addEventListener('scroll', () => scheduleUpdate(), { passive: true });
  window.addEventListener('resize', () => scheduleUpdate({ forceTocCheck: true }), { passive: true });
  window.addEventListener('hashchange', () => scheduleUpdate({ forceTocCheck: true }), { passive: true });
  window.requestAnimationFrame(() => render({ isInitial: true }));
}
