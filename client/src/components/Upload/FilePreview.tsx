import React from 'react';
import type { UploadFile } from '../../types';

interface FilePreviewProps {
  file: UploadFile;
  onAbort: (id: string) => void;
}

const statusColors: Record<string, string> = {
  pending: 'bg-slate-600',
  uploading: 'bg-indigo-500',
  done: 'bg-emerald-500',
  error: 'bg-red-500',
};

export function FilePreview({ file, onAbort }: FilePreviewProps) {
  const previewUrl = React.useMemo(() => URL.createObjectURL(file.file), [file.file]);

  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-800 p-3">
      <img
        src={previewUrl}
        alt={file.file.name}
        className="h-12 w-12 rounded object-cover flex-shrink-0"
        onLoad={() => URL.revokeObjectURL(previewUrl)}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 truncate">{file.file.name}</p>
        <p className="text-xs text-slate-400">{(file.file.size / 1024).toFixed(1)} KB</p>
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusColors[file.status]}`}
            style={{ width: `${file.progress}%` }}
          />
        </div>
        {file.error && <p className="text-xs text-red-400 mt-0.5">{file.error}</p>}
      </div>
      <button
        onClick={() => onAbort(file.id)}
        className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0"
        title="Remove"
      >
        ✕
      </button>
    </div>
  );
}
