import { useEffect, useRef, useCallback } from 'react';

export function useInfiniteScroll(onLoadMore: () => void, hasMore: boolean) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const observer = useRef<IntersectionObserver | null>(null);

  const setSentinel = useCallback(
    (node: HTMLDivElement | null) => {
      if (observer.current) observer.current.disconnect();
      sentinelRef.current = node;
      if (!node || !hasMore) return;

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) onLoadMore();
        },
        { threshold: 0.1 }
      );
      observer.current.observe(node);
    },
    [onLoadMore, hasMore]
  );

  useEffect(() => {
    return () => observer.current?.disconnect();
  }, []);

  return { setSentinel };
}
