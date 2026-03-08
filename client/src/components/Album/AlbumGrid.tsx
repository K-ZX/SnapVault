import React, { useState } from 'react';
import type { Album } from '../../types';
import { createAlbum, deleteAlbum } from '../../services/api';
import { AlbumCover } from './AlbumCover';

interface AlbumGridProps {
  albums: Album[];
  onSelectAlbum: (album: Album | null) => void;
  selectedAlbumId?: string;
  onAlbumCreated: (album: Album) => void;
  onAlbumDeleted: (id: string) => void;
}

export function AlbumGrid({
  albums,
  onSelectAlbum,
  selectedAlbumId,
  onAlbumCreated,
  onAlbumDeleted,
}: AlbumGridProps) {
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const album = await createAlbum({ name: newName.trim() });
      onAlbumCreated(album);
      setNewName('');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteAlbum(id);
    onAlbumDeleted(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => onSelectAlbum(null)}
          className={`rounded-full px-3 py-1 text-sm transition-colors ${
            !selectedAlbumId ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          All Photos
        </button>
        {albums.map((a) => (
          <button
            key={a._id}
            onClick={() => onSelectAlbum(a)}
            className={`rounded-full px-3 py-1 text-sm transition-colors whitespace-nowrap ${
              selectedAlbumId === a._id
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      {albums.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {albums.map((a) => (
            <AlbumCover
              key={a._id}
              album={a}
              onClick={onSelectAlbum}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New album name…"
          className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={creating || !newName.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          Create
        </button>
      </form>
    </div>
  );
}
