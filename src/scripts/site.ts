const themeToggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('fth-theme', next);
});

const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu]');
const nav = document.querySelector<HTMLElement>('#site-nav');
menuBtn?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
});

interface ToolHit {
  slug: string;
  name: string;
  short: string;
  keywords: string[];
}

const indexEl = document.getElementById('tool-index');
const tools: ToolHit[] = indexEl ? JSON.parse(indexEl.textContent || '[]') : [];
const input = document.querySelector<HTMLInputElement>('#site-search');
const results = document.querySelector<HTMLElement>('#search-results');

function render(query: string) {
  if (!results) return;
  const q = query.trim().toLowerCase();
  if (!q) {
    results.classList.remove('open');
    results.innerHTML = '';
    return;
  }
  const hits = tools
    .filter((tool) =>
      [tool.name, tool.short, tool.slug, ...tool.keywords].join(' ').toLowerCase().includes(q),
    )
    .slice(0, 8);
  results.innerHTML = hits.length
    ? hits
        .map(
          (tool) =>
            `<a href="/tools/${tool.slug}/"><strong>${tool.name}</strong><br><span>${tool.short}</span></a>`,
        )
        .join('')
    : '<a href="/tools/">No exact match. Browse all tools</a>';
  results.classList.add('open');
}

input?.addEventListener('input', () => render(input.value));
input?.addEventListener('focus', () => {
  if (input.value) render(input.value);
});
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Node)) return;
  if (!document.querySelector('[data-search]')?.contains(event.target)) {
    results?.classList.remove('open');
  }
});
