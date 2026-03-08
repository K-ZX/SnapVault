import React, { useState, useCallback, useEffect } from 'react';
import type { Media, Album } from './types';
import { DropZone } from './components/Upload/DropZone';
import { UploadProgress } from './components/Upload/UploadProgress';
import { MasonryGrid } from './components/Gallery/MasonryGrid';
import { Lightbox } from './components/Gallery/Lightbox';
import { AlbumGrid } from './components/Album/AlbumGrid';
import { useUpload } from './hooks/useUpload';
import { fetchAlbums } from './services/api';

export default function App() {
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);
  const [galleryItems, setGalleryItems] = useState<Media[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Single source of truth for albums
  const [albums, setAlbums] = useState<Album[]>([]);
  const [uploadAlbumId, setUploadAlbumId] = useState<string>('');

  const loadAlbums = useCallback(() => {
    fetchAlbums().then(setAlbums).catch(console.error);
  }, []);

  useEffect(() => { loadAlbums(); }, [loadAlbums]);

  // Re-fetch albums after each upload so mediaCount stays current
  const handleUploaded = useCallback((media: Media) => {
    setRefreshKey((k) => k + 1);
    loadAlbums();
    void media;
  }, [loadAlbums]);

  const { files, addFiles, abort, clear } = useUpload(handleUploaded, uploadAlbumId || undefined);

  const handleAlbumCreated = useCallback((album: Album) => {
    setAlbums((prev) => [album, ...prev]);
  }, []);

  const handleAlbumDeleted = useCallback((id: string) => {
    setAlbums((prev) => prev.filter((a) => a._id !== id));
    // Clear upload target if the deleted album was selected
    setUploadAlbumId((prev) => (prev === id ? '' : prev));
    // Clear gallery filter if the deleted album was being viewed
    setSelectedAlbum((prev) => (prev?._id === id ? null : prev));
  }, []);

  const handleSelect = useCallback((media: Media) => {
    setSelectedMedia(media);
  }, []);

  const lightboxIndex = galleryItems.findIndex((m) => m._id === selectedMedia?._id);

  const handlePrev = useCallback(() => {
    if (lightboxIndex > 0) setSelectedMedia(galleryItems[lightboxIndex - 1]);
  }, [lightboxIndex, galleryItems]);

  const handleNext = useCallback(() => {
    if (lightboxIndex < galleryItems.length - 1) setSelectedMedia(galleryItems[lightboxIndex + 1]);
  }, [lightboxIndex, galleryItems]);

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="border-b border-slate-700 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center gap-3">
          <svg className="h-7 w-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
          </svg>
          <h1 className="text-xl font-bold text-white tracking-tight">SnapVault</h1>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 space-y-8">
        {/* Upload section */}
        <section className="space-y-3">
          {albums.length > 0 && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-400 whitespace-nowrap">Upload to:</label>
              <select
                value={uploadAlbumId}
                onChange={(e) => setUploadAlbumId(e.target.value)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">No album</option>
                {albums.map((a) => (
                  <option key={a._id} value={a._id}>{a.name}</option>
                ))}
              </select>
            </div>
          )}
          <DropZone onFiles={addFiles}>
            <UploadProgress files={files} onAbort={abort} onClear={clear} />
          </DropZone>
        </section>

        {/* Albums */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-3">Albums</h2>
          <AlbumGrid
            albums={albums}
            onSelectAlbum={setSelectedAlbum}
            selectedAlbumId={selectedAlbum?._id}
            onAlbumCreated={handleAlbumCreated}
            onAlbumDeleted={handleAlbumDeleted}
          />
        </section>

        {/* Gallery */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-3">
            {selectedAlbum ? selectedAlbum.name : 'All Photos'}
          </h2>
          <MasonryGrid
            albumId={selectedAlbum?._id}
            onSelect={handleSelect}
            refreshKey={refreshKey}
          />
        </section>
      </main>

      <Lightbox
        media={selectedMedia}
        onClose={() => setSelectedMedia(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        hasPrev={lightboxIndex > 0}
        hasNext={lightboxIndex < galleryItems.length - 1}
      />
    </div>
  );
}
