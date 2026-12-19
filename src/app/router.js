const routes = new Map();
let cleanup = null;
export function register(path, page) { routes.set(path, page); }
export const params = () => new URLSearchParams(location.hash.split('?')[1] || '');
export const currentPath = () => location.hash.replace(/^#\/?/, '').split('?')[0];
export function navigate(path) { location.hash = '#/' + path; }

export function start(root, onChange) {
  const run = () => {
    const path = routes.has(currentPath()) ? currentPath() : '';
    cleanup?.(); cleanup = null; root.replaceChildren();
    const page = routes.get(path);
    document.title = path ? `${page.title} · PERIODICUM` : 'PERIODICUM';
    root.classList.remove('page-enter'); void root.offsetWidth; root.classList.add('page-enter');
    cleanup = page.render(root) || null;
    window.scrollTo(0, 0);
    onChange?.(path);
  };
  addEventListener('hashchange', run);
  run();
}
