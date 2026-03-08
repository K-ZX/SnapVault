import React from 'react';
import type { UploadFile } from '../../types';
import { FilePreview } from './FilePreview';

interface UploadProgressProps {
  files: UploadFile[];
  onAbort: (id: string) => void;
  onClear: () => void;
}

export function UploadProgress({ files, onAbort, onClear }: UploadProgressProps) {
  if (files.length === 0) return null;

  const done = files.filter((f) => f.status === 'done').length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {done}/{files.length} uploaded
        </p>
        {done === files.length && (
          <button onClick={onClear} className="text-xs text-indigo-400 hover:text-indigo-300">
            Clear
          </button>
        )}
      </div>
      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {files.map((f) => (
          <FilePreview key={f.id} file={f} onAbort={onAbort} />
        ))}
      </div>
    </div>
  );
}
