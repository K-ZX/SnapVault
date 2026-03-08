import React from 'react';
import type { Media } from '../../types';
import { thumbnailUrl } from '../../services/api';
import { useImageLazy } from '../../hooks/useImageLazy';

interface MediaCardProps {
  media: Media;
  onClick: (media: Media) => void;
  onDelete?: (id: string) => void;
}

export function MediaCard({ media, onClick, onDelete }: MediaCardProps) {
  const { imgRef, inView, loaded, setLoaded } = useImageLazy();
  const aspect = media.dimensions.height / media.dimensions.width;

  return (
    <div
      className="group relative overflow-hidden rounded-lg bg-slate-800 cursor-pointer"
      style={{ paddingBottom: `${aspect * 100}%` }}
      onClick={() => onClick(media)}
    >
      {/* Blurhash placeholder */}
      {media.metadata.blurhash && !loaded && (
        <img
          src={media.metadata.blurhash}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden
        />
      )}

      {/* Lazy loaded thumbnail */}
      <img
        ref={imgRef}
        src={inView ? thumbnailUrl(media._id) : undefined}
        alt={media.originalName}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
      />

      {/* Hover overlay */}
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2">
        <p className="text-xs text-white truncate">{media.originalName}</p>
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(media._id); }}
            className="absolute top-2 right-2 rounded bg-red-600/80 px-1.5 py-0.5 text-xs text-white hover:bg-red-500"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
