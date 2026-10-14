export function scrollToHash(hash: string): void {
  window.setTimeout(() => {
    document.getElementById(hash)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, 40);
}