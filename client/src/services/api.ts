import type { Media, Album, PaginatedMedia } from '../types';

const BASE = '/api';

// ── Media ─────────────────────────────────────────────────────────────────────

export async function fetchMedia(page = 1, albumId?: string): Promise<PaginatedMedia> {
  const params = new URLSearchParams({ page: String(page) });
  if (albumId) params.set('albumId', albumId);
  const res = await fetch(`${BASE}/media?${params}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchMediaById(id: string): Promise<Media> {
  const res = await fetch(`${BASE}/media/${id}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function thumbnailUrl(id: string) {
  return `${BASE}/media/${id}/thumbnail`;
}

export function fileUrl(id: string) {
  return `${BASE}/media/${id}/file`;
}

export async function deleteMedia(id: string): Promise<void> {
  const res = await fetch(`${BASE}/media/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(await res.text());
}

export async function updateMedia(id: string, patch: { tags?: string[]; albumId?: string | null }): Promise<Media> {
  const res = await fetch(`${BASE}/media/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ── Albums ────────────────────────────────────────────────────────────────────

export async function fetchAlbums(): Promise<Album[]> {
  const res = await fetch(`${BASE}/albums`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createAlbum(data: { name: string; description?: string; isPublic?: boolean }): Promise<Album> {
  const res = await fetch(`${BASE}/albums`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateAlbum(id: string, data: Partial<Album>): Promise<Album> {
  const res = await fetch(`${BASE}/albums/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteAlbum(id: string): Promise<void> {
  const res = await fetch(`${BASE}/albums/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(await res.text());
}

export async function addMediaToAlbum(albumId: string, mediaId: string): Promise<Media> {
  const res = await fetch(`${BASE}/albums/${albumId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mediaId }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function removeMediaFromAlbum(albumId: string, mediaId: string): Promise<void> {
  const res = await fetch(`${BASE}/albums/${albumId}/media/${mediaId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(await res.text());
}
