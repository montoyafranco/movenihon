interface HeadingEntry {
  id: string;
  label: string;
  el: HTMLElement;
}

let initialized = false;
let ticking = false;

const ACTIVE_SIDEBAR_CLASSES = ['border-brand', 'text-brand', 'font-bold', 'bg-rose-50/50'];
const INACTIVE_SIDEBAR_CLASSES = ['border-transparent', 'text-ink-muted', 'font-medium'];

const ACTIVE_MOBILE_CLASSES = ['bg-rose-50', 'text-brand', 'font-bold'];
const INACTIVE_MOBILE_CLASSES = ['text-ink-muted', 'font-medium'];

export function initGuideWayfinding(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  const progressBars = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reading-progress], [data-mobile-toc-progress]'),
  );
  const sidebarLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-sidebar-toc-link]'),
  );
  const mobileLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-mobile-toc-link]'),
  );
  const mobileCounter = document.querySelector<HTMLElement>('[data-mobile-toc-counter]');
  const mobileCurrent = document.querySelector<HTMLElement>('[data-mobile-toc-current]');

  const seenIds = new Set<string>();
  const headings: HeadingEntry[] = [];

  document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]').forEach((link) => {
    const id = link.dataset.tocLink;
    if (!id || seenIds.has(id)) return;
    const el = document.getElementById(id);
    if (!el) return;
    seenIds.add(id);
    headings.push({
      id,
      label: (link.dataset.tocLabel || link.textContent || id).trim(),
      el,
    });
  });

  const render = (): void => {
    ticking = false;

    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    const widthVal = `${pct.toFixed(1)}%`;

    for (const bar of progressBars) {
      bar.style.width = widthVal;
    }

    if (headings.length === 0) return;

    const activationOffset = 136;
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

    if (mobileCounter) {
      mobileCounter.textContent = `${activeIdx + 1}/${headings.length}`;
    }
    if (mobileCurrent) {
      mobileCurrent.textContent = activeEntry.label;
    }

    for (const link of sidebarLinks) {
      const isActive = link.dataset.sidebarTocLink === activeEntry.id;
      if (isActive) {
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
  };

  const scheduleUpdate = (): void => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(render);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  render();
}
