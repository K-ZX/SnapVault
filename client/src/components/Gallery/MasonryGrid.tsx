import React, { useState, useEffect, useCallback } from 'react';
import type { Media } from '../../types';
import { fetchMedia, deleteMedia } from '../../services/api';
import { MediaCard } from './MediaCard';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';

interface MasonryGridProps {
  albumId?: string;
  onSelect: (media: Media) => void;
  refreshKey?: number;
}

export function MasonryGrid({ albumId, onSelect, refreshKey }: MasonryGridProps) {
  const [items, setItems] = useState<Media[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const hasMore = page <= pages;

  const loadPage = useCallback(
    async (p: number) => {
      if (loading) return;
      setLoading(true);
      try {
        const data = await fetchMedia(p, albumId);
        setItems((prev) => (p === 1 ? data.items : [...prev, ...data.items]));
        setPages(data.pages);
      } finally {
        setLoading(false);
      }
    },
    [albumId, loading]
  );

  // Reset on albumId or refreshKey change
  useEffect(() => {
    setItems([]);
    setPage(1);
    setPages(1);
    loadPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albumId, refreshKey]);

  const loadMore = useCallback(() => {
    const nextPage = page + 1;
    if (nextPage > pages) return;
    setPage(nextPage);
    loadPage(nextPage);
  }, [page, pages, loadPage]);

  const { setSentinel } = useInfiniteScroll(loadMore, hasMore && !loading);

  const handleDelete = useCallback(async (id: string) => {
    await deleteMedia(id);
    setItems((prev) => prev.filter((m) => m._id !== id));
  }, []);

  if (!loading && items.length === 0) {
    return (
      <p className="text-center text-slate-500 py-16">No images yet. Upload some above!</p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="columns-2 gap-3 sm:columns-3 lg:columns-4 xl:columns-5 space-y-3">
        {items.map((m) => (
          <div key={m._id} className="break-inside-avoid">
            <MediaCard media={m} onClick={onSelect} onDelete={handleDelete} />
          </div>
        ))}
      </div>

      <div ref={setSentinel} className="h-8 flex items-center justify-center">
        {loading && <span className="text-slate-500 text-sm">Loading…</span>}
      </div>
    </div>
  );
}
