/**
 * Smooth in-page scrolling for `<a href="#section">` links WITHOUT leaving `#section`
 * in the address bar. Links keep a real `href`, so they still work without JavaScript.
 */
export function installCleanAnchorScrolling(): void {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
    if (!link) return;
    const id = decodeURIComponent((link.getAttribute('href') ?? '').slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Visitors opening an old shared link with a hash still land on the section, then the URL is cleaned.
  if (window.location.hash) {
    const id = decodeURIComponent(window.location.hash.slice(1));
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  }
}
