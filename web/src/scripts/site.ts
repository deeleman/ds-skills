const root = document.documentElement;

// Theme: system → light → dark → system.
const themes = ['system', 'light', 'dark'] as const;
type Theme = (typeof themes)[number];

function applyTheme(choice: Theme) {
  root.dataset.themeChoice = choice;
  if (choice === 'system') delete root.dataset.theme;
  else root.dataset.theme = choice;
  try {
    if (choice === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', choice);
  } catch {}
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.setAttribute('aria-label', `Colour theme: ${choice}`);
  }
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
  button.addEventListener('click', () => {
    const current = (root.dataset.themeChoice as Theme) ?? 'system';
    applyTheme(themes[(themes.indexOf(current) + 1) % themes.length]);
  });
}
applyTheme((root.dataset.themeChoice as Theme) ?? 'system');

// Mobile drawer.
const setDrawer = (open: boolean) => {
  if (open) root.dataset.drawer = 'open';
  else delete root.dataset.drawer;
};
document.querySelector('[data-drawer-open]')?.addEventListener('click', () => setDrawer(true));
for (const el of document.querySelectorAll('[data-drawer-close]')) el.addEventListener('click', () => setDrawer(false));
for (const link of document.querySelectorAll('.sidebar a')) link.addEventListener('click', () => setDrawer(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setDrawer(false);
});

// Copy buttons.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy ?? '');
      button.dataset.copied = '';
      button.setAttribute('aria-label', 'Copied');
      setTimeout(() => {
        delete button.dataset.copied;
        button.setAttribute('aria-label', 'Copy to clipboard');
      }, 1600);
    } catch {}
  });
}

// Tabs.
for (const tablist of document.querySelectorAll<HTMLElement>('[role="tablist"]')) {
  const tabs = [...tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const select = (tab: HTMLButtonElement, focus = false) => {
    for (const t of tabs) {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls') ?? '')?.toggleAttribute('hidden', !selected);
    }
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (step) select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
}

// Scroll spy: marks the link for the section in view.
const spyLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy]')];
if (spyLinks.length) {
  const sections = spyLinks
    .map((link) => document.getElementById(link.dataset.spy ?? ''))
    .filter((el): el is HTMLElement => !!el);
  const update = () => {
    const line = window.innerHeight * 0.3;
    let active: string | undefined;
    for (const section of sections) if (section.getBoundingClientRect().top <= line) active = section.id;
    for (const link of spyLinks) {
      if (link.dataset.spy === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', update, { passive: true });
  update();
}
