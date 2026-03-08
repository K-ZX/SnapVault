import { useState, useRef, useCallback } from 'react';

export function useImageLazy() {
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (observer.current) observer.current.disconnect();
    if (!node) return;

    observer.current = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.current?.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.current.observe(node);
  }, []);

  return { imgRef, inView, loaded, setLoaded };
}
