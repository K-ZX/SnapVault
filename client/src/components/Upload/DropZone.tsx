import React, { useCallback, useState } from 'react';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  children?: React.ReactNode;
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_SIZE = 20 * 1024 * 1024;

function validate(files: File[]): { valid: File[]; errors: string[] } {
  const valid: File[] = [];
  const errors: string[] = [];
  for (const f of files) {
    if (!ACCEPTED.includes(f.type)) {
      errors.push(`${f.name}: unsupported type`);
    } else if (f.size > MAX_SIZE) {
      errors.push(`${f.name}: exceeds 20 MB`);
    } else {
      valid.push(f);
    }
  }
  return { valid, errors };
}

export function DropZone({ onFiles, children }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const files = Array.from(e.dataTransfer.files);
      const { valid, errors } = validate(files);
      setValidationErrors(errors);
      if (valid.length) onFiles(valid);
    },
    [onFiles]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      const { valid, errors } = validate(files);
      setValidationErrors(errors);
      if (valid.length) onFiles(valid);
      e.target.value = '';
    },
    [onFiles]
  );

  return (
    <div className="flex flex-col gap-3">
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-10 cursor-pointer transition-colors ${
          dragging
            ? 'border-indigo-400 bg-indigo-950'
            : 'border-slate-600 bg-slate-800 hover:border-indigo-500 hover:bg-slate-700'
        }`}
      >
        <input
          type="file"
          multiple
          accept={ACCEPTED.join(',')}
          className="sr-only"
          onChange={handleChange}
        />
        <svg className="h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 16.5V18a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 18v-1.5M16.5 12L12 7.5m0 0L7.5 12M12 7.5V18" />
        </svg>
        <p className="text-slate-300 text-sm font-medium">
          {dragging ? 'Drop to upload' : 'Drag & drop images, or click to browse'}
        </p>
        <p className="text-slate-500 text-xs">JPEG, PNG, WebP, AVIF — max 20 MB each</p>
      </label>

      {validationErrors.length > 0 && (
        <ul className="text-red-400 text-xs space-y-1">
          {validationErrors.map((err, i) => (
            <li key={i}>⚠ {err}</li>
          ))}
        </ul>
      )}

      {children}
    </div>
  );
}
