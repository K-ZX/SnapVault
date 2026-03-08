import { useState, useCallback, useRef } from 'react';
import type { UploadFile, Media } from '../types';

let idCounter = 0;
const nextId = () => String(++idCounter);

export function useUpload(onSuccess?: (media: Media) => void, albumId?: string) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const aborters = useRef<Map<string, XMLHttpRequest>>(new Map());

  const updateFile = useCallback((id: string, patch: Partial<UploadFile>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }, []);

  const uploadOne = useCallback(
    (uploadFile: UploadFile) => {
      const xhr = new XMLHttpRequest();
      aborters.current.set(uploadFile.id, xhr);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          updateFile(uploadFile.id, { progress: Math.round((e.loaded / e.total) * 100) });
        }
      };

      xhr.onload = () => {
        aborters.current.delete(uploadFile.id);
        if (xhr.status >= 200 && xhr.status < 300) {
          const result: Media = JSON.parse(xhr.responseText);
          updateFile(uploadFile.id, { status: 'done', progress: 100, result });
          onSuccess?.(result);
        } else {
          updateFile(uploadFile.id, { status: 'error', error: xhr.statusText });
        }
      };

      xhr.onerror = () => {
        aborters.current.delete(uploadFile.id);
        updateFile(uploadFile.id, { status: 'error', error: 'Network error' });
      };

      const formData = new FormData();
      formData.append('file', uploadFile.file);
      if (albumId) formData.append('albumId', albumId);

      xhr.open('POST', '/api/upload');
      xhr.send(formData);
      updateFile(uploadFile.id, { status: 'uploading' });
    },
    [updateFile, onSuccess, albumId]
  );

  const addFiles = useCallback(
    (rawFiles: File[]) => {
      const newItems: UploadFile[] = rawFiles.map((file) => ({
        id: nextId(),
        file,
        status: 'pending',
        progress: 0,
      }));
      setFiles((prev) => [...prev, ...newItems]);
      newItems.forEach((item) => uploadOne(item));
    },
    [uploadOne]
  );

  const abort = useCallback((id: string) => {
    aborters.current.get(id)?.abort();
    aborters.current.delete(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const clear = useCallback(() => {
    setFiles([]);
  }, []);

  return { files, addFiles, abort, clear };
}
