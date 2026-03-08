# CLAUDE.md — SnapVault (Media Upload & Gallery Platform)

## Project Overview
Build a media upload and gallery platform where users can upload images, organize them into albums, and browse a responsive masonry gallery. Focuses on file handling, streams, and advanced React patterns.

## Tech Stack
- **Backend:** Node.js, Express, TypeScript, Multer, Sharp
- **Frontend:** React 18+, TypeScript, Vite
- **Database:** MongoDB with Mongoose + GridFS
- **Styling:** Tailwind CSS
- **Image Processing:** Sharp (resize, thumbnails, compression)

## Project Structure
```
snapvault/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   │   ├── uploadController.ts
│   │   │   ├── mediaController.ts
│   │   │   └── albumController.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── upload.ts            # Multer config
│   │   │   └── imageProcessor.ts    # Sharp pipeline
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── gridfsService.ts     # GridFS operations
│   │   │   └── imageService.ts      # Sharp processing
│   │   ├── types/
│   │   └── index.ts
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Gallery/
│   │   │   │   ├── MasonryGrid.tsx
│   │   │   │   ├── MediaCard.tsx
│   │   │   │   └── Lightbox.tsx
│   │   │   ├── Upload/
│   │   │   │   ├── DropZone.tsx
│   │   │   │   ├── UploadProgress.tsx
│   │   │   │   └── FilePreview.tsx
│   │   │   └── Album/
│   │   │       ├── AlbumGrid.tsx
│   │   │       └── AlbumCover.tsx
│   │   ├── hooks/
│   │   │   ├── useUpload.ts
│   │   │   ├── useInfiniteScroll.ts
│   │   │   └── useImageLazy.ts
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## Data Models

### Media
```typescript
interface IMedia {
  _id: ObjectId;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  dimensions: { width: number; height: number };
  gridfsFileId: ObjectId;         // Original file in GridFS
  thumbnailFileId: ObjectId;      // Thumbnail in GridFS
  userId: ObjectId;
  albumId?: ObjectId;
  tags: string[];
  metadata: {
    exif?: Record<string, unknown>;
    blurhash?: string;            // Placeholder blur hash
  };
  createdAt: Date;
}
```

### Album
```typescript
interface IAlbum {
  _id: ObjectId;
  name: string;
  description?: string;
  coverMediaId?: ObjectId;
  userId: ObjectId;
  mediaCount: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## API Endpoints

### Upload
- `POST /api/upload` — Upload single file (multipart/form-data)
- `POST /api/upload/batch` — Upload multiple files (max 10)

### Media
- `GET /api/media` — List user's media (paginated, filterable)
- `GET /api/media/:id` — Get media metadata
- `GET /api/media/:id/file` — Stream original file
- `GET /api/media/:id/thumbnail` — Stream thumbnail
- `DELETE /api/media/:id` — Delete media + GridFS files
- `PATCH /api/media/:id` — Update tags, album assignment

### Albums
- `GET /api/albums` — List user's albums
- `POST /api/albums` — Create album
- `PUT /api/albums/:id` — Update album
- `DELETE /api/albums/:id` — Delete album
- `POST /api/albums/:id/media` — Add media to album
- `DELETE /api/albums/:id/media/:mediaId` — Remove from album

## Image Processing Pipeline
When a file is uploaded:
1. Multer receives the file into a memory buffer
2. Sharp validates the image and extracts dimensions
3. Original is stored in GridFS
4. Sharp generates a 400px-wide thumbnail
5. Thumbnail is stored in GridFS
6. Media document is created with both GridFS references
7. Response includes media metadata + thumbnail URL

## Frontend Features
1. **DropZone** — Drag-and-drop area with file type validation, max size check
2. **UploadProgress** — Per-file progress bars using XMLHttpRequest upload events
3. **MasonryGrid** — CSS Grid or column-based masonry layout, responsive breakpoints
4. **MediaCard** — Thumbnail with hover overlay (title, actions)
5. **Lightbox** — Full-screen image viewer with keyboard navigation
6. **LazyLoad** — IntersectionObserver-based lazy loading for thumbnails
7. **AlbumGrid** — Album covers with media count badges

## Key Implementation Details
- Multer configured with memory storage (not disk) for piping to Sharp
- Sharp pipeline: `sharp(buffer).resize(400).jpeg({ quality: 80 }).toBuffer()`
- GridFS bucket created from mongoose connection: `new mongoose.mongo.GridFSBucket(db)`
- Streaming responses for file serving: `gridFSBucket.openDownloadStream(fileId).pipe(res)`
- Upload progress tracked via `XMLHttpRequest` onprogress (not fetch, which doesn't support upload progress)
- `useUpload` hook manages file queue, progress state, and abort controllers
- `useInfiniteScroll` hook uses IntersectionObserver for pagination trigger
- Implement image blurhash generation for placeholder loading states
- Set proper Content-Type and Content-Disposition headers on file responses

## Coding Conventions
- Streams are always piped with error handling: `.on('error', next)`
- File validation happens at both Multer (fileFilter) and Sharp (format check)
- All GridFS operations wrapped in try/catch with cleanup on failure
- Component composition: DropZone renders FilePreview children
- Custom hooks return `{ data, loading, error, actions }` pattern

## Commands
```bash
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

## Build Order
1. Express + Multer setup with file validation
2. MongoDB + GridFS service for storing/retrieving files
3. Sharp image processing pipeline
4. Upload and media API routes
5. Album model and routes
6. React DropZone with drag-and-drop
7. Upload progress tracking
8. MasonryGrid with lazy loading
9. Lightbox viewer
10. Album management UI
