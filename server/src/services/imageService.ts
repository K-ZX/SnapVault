import sharp from 'sharp';

export interface ProcessedImage {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
}

export async function processOriginal(buffer: Buffer): Promise<ProcessedImage> {
  const image = sharp(buffer);
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error('Invalid image: could not read dimensions');
  }

  const allowedFormats = ['jpeg', 'png', 'webp', 'avif'];
  if (!metadata.format || !allowedFormats.includes(metadata.format)) {
    throw new Error(`Unsupported image format: ${metadata.format}`);
  }

  return {
    buffer,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
  };
}

export async function generateThumbnail(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(400, undefined, { withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
}

export async function generateBlurhash(buffer: Buffer): Promise<string> {
  // Resize to tiny image for blurhash encoding
  const { data, info } = await sharp(buffer)
    .resize(32, 32, { fit: 'inside' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Simple base64 placeholder — replace with actual blurhash lib if needed
  const tiny = await sharp(buffer)
    .resize(8, 8, { fit: 'inside' })
    .jpeg({ quality: 20 })
    .toBuffer();

  void data; void info;
  return `data:image/jpeg;base64,${tiny.toString('base64')}`;
}
