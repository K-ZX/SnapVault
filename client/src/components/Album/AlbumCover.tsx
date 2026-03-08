import React, { useEffect, useState } from 'react';
import type { Album, Media } from '../../types';
import { fetchMedia, thumbnailUrl } from '../../services/api';

interface AlbumCoverProps {
  album: Album;
  onClick: (album: Album) => void;
  onDelete: (id: string) => void;
}

export function AlbumCover({ album, onClick, onDelete }: AlbumCoverProps) {
  const [previews, setPreviews] = useState<Media[]>([]);

  useEffect(() => {
    if (album.mediaCount === 0) return;
    fetchMedia(1, album._id)
      .then((data) => setPreviews(data.items.slice(0, 4)))
      .catch(() => setPreviews([]));
  }, [album._id, album.mediaCount]);

  const cells = Array.from({ length: 4 }, (_, i) => previews[i] ?? null);
  const hasPhotos = previews.length > 0;

  return (
    <div
      className="group relative cursor-pointer rounded-xl overflow-hidden bg-slate-800 aspect-square"
      onClick={() => onClick(album)}
    >
      {/* 2×2 photo grid */}
      {hasPhotos ? (
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-0.5 bg-slate-900">
          {cells.map((media, i) =>
            media ? (
              <img
                key={media._id}
                src={thumbnailUrl(media._id)}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div key={i} className="h-full w-full bg-slate-700" />
            )
          )}
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-700">
          <svg className="h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M4.5 19.5h15a.75.75 0 00.75-.75V6.75a.75.75 0 00-.75-.75H4.5a.75.75 0 00-.75.75v12c0 .414.336.75.75.75z" />
          </svg>
        </div>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-sm font-medium text-white truncate">{album.name}</p>
        <p className="text-xs text-slate-300">{album.mediaCount} photos</p>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(album._id); }}
          className="absolute top-2 right-2 rounded bg-red-600/80 px-1.5 py-0.5 text-xs text-white hover:bg-red-500"
        >
          Delete
        </button>
      </div>

      {/* Always visible badge */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-3 py-1.5 group-hover:opacity-0 transition-opacity">
        <p className="text-xs font-medium text-white truncate">{album.name}</p>
        <p className="text-xs text-slate-400">{album.mediaCount} photos</p>
      </div>
    </div>
  );
}
