import { useEffect } from 'react';

/**
 * Observes elements with [data-reveal] and adds the "revealed" class when they
 * enter the viewport so scroll-triggered sections fade into view.
 */
export function useScrollReveal(dependencyKey = '') {
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (targets.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => {
      el.classList.remove('revealed');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [dependencyKey]);
}

export default useScrollReveal;
