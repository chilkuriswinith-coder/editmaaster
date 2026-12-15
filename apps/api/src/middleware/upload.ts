import multer from 'multer';
import { MAX_ASSIGNMENT_FILE_BYTES, validateAssignmentUploadMeta } from '@2bhk/schemas';

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_ASSIGNMENT_FILE_BYTES,
    files: 1,
  },
});

const STUDIO_ASSET_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.woff2',
  '.glb',
  '.gltf',
  '.mp4',
  '.mov',
  '.cube',
  '.zip',
  '.wav',
] as const;

function hasMaliciousMagicBytes(buffer: Buffer): boolean {
  const headHex = buffer.subarray(0, 8).toString('hex').toLowerCase();
  const headText = buffer.subarray(0, 64).toString('utf8').trimStart().toLowerCase();

  return (
    headHex.startsWith('4d5a') || // MZ (.exe/.dll)
    headHex.startsWith('7f454c46') || // ELF
    headHex.startsWith('cafebabe') ||
    headHex.startsWith('feedface') ||
    headText.startsWith('#!/') ||
    headText.startsWith('<!doctype html') ||
    headText.startsWith('<html') ||
    headText.startsWith('<script') ||
    headText.startsWith('<svg')
  );
}

/**
 * Inspects leading file bytes to reject executable binaries (MZ/PE, ELF, Mach-O)
 * or active script/HTML payloads disguised with a creative extension.
 */
export function inspectUploadMagicBytes(
  buffer: Buffer,
  filename: string
): { ok: true } | { ok: false; error: string } {
  const metaCheck = validateAssignmentUploadMeta({ name: filename, size: buffer.length });
  if (!metaCheck.ok) return metaCheck;

  if (hasMaliciousMagicBytes(buffer)) {
    return {
      ok: false,
      error: 'Security check rejected disguised executable or script content.',
    };
  }

  return { ok: true };
}

/**
 * Validates studio asset uploads (images, 3D GLB/GLTF, fonts, LUTs, compressed packs).
 */
export function inspectStudioAssetUpload(
  buffer: Buffer,
  filename: string
): { ok: true } | { ok: false; error: string } {
  const lower = filename.trim().toLowerCase();
  const allowed = STUDIO_ASSET_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!allowed || buffer.length <= 0 || buffer.length > MAX_ASSIGNMENT_FILE_BYTES) {
    return {
      ok: false,
      error: `Unsupported asset format or size. Allowed: ${STUDIO_ASSET_EXTENSIONS.join(', ')}`,
    };
  }
  if (hasMaliciousMagicBytes(buffer)) {
    return {
      ok: false,
      error: 'Security check rejected disguised executable or script payload in asset.',
    };
  }
  return { ok: true };
}
