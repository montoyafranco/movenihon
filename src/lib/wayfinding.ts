interface HeadingEntry {
  id: string;
  label: string;
  el: HTMLElement;
}

let initialized = false;
let ticking = false;
let lastActiveId = '';

const ACTIVE_SIDEBAR_CLASSES = ['border-brand', 'text-brand', 'font-bold', 'bg-rose-50/50'];
const INACTIVE_SIDEBAR_CLASSES = ['border-transparent', 'text-ink-muted', 'font-medium'];

const ACTIVE_MOBILE_CLASSES = ['bg-rose-50', 'text-brand', 'font-bold'];
const INACTIVE_MOBILE_CLASSES = ['text-ink-muted', 'font-medium'];

function keepLinkVisibleInAside(aside: HTMLElement | null, activeLink: HTMLAnchorElement | null): void {
  if (!aside || !activeLink || aside.scrollHeight <= aside.clientHeight) {
    return;
  }

  const asideRect = aside.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  const padding = 20;

  if (linkRect.top < asideRect.top + padding) {
    const delta = linkRect.top - asideRect.top - padding;
    aside.scrollTo({
      top: Math.max(0, aside.scrollTop + delta),
      behavior: 'smooth',
    });
  } else if (linkRect.bottom > asideRect.bottom - padding) {
    const delta = linkRect.bottom - asideRect.bottom + padding;
    aside.scrollTo({
      top: aside.scrollTop + delta,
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

    if (activeEntry.id !== lastActiveId) {
      lastActiveId = activeEntry.id;
      let activeSidebarLink: HTMLAnchorElement | null = null;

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

      if (isDesktop) {
        keepLinkVisibleInAside(sidebarAside, activeSidebarLink);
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
