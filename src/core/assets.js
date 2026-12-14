/**
 * 零延迟图鉴资源包加载器（自动解包 WebP icons.pack / portraits.pack 到内存 blob URL，并无缝兼容单文件开发模式）
 */

const blobMap = new Map();
let packsReady = false;

async function unpackBundle(packUrl, prefix, onProgress) {
  try {
    const res = await fetch(packUrl);
    if (!res.ok) return 0;
    const buf = await res.arrayBuffer();
    const view = new DataView(buf);
    // Magic: "GHPK"
    if (buf.byteLength < 12) return 0;
    const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    if (magic !== 'GHPK') return 0;
    const metaLen = view.getUint32(4, true);
    const metaBytes = new Uint8Array(buf, 8, metaLen);
    const manifest = JSON.parse(new TextDecoder().decode(metaBytes));
    const dataOffset = 8 + metaLen;
    let count = 0;
    for (const entry of manifest.files) {
      const slice = buf.slice(dataOffset + entry.offset, dataOffset + entry.offset + entry.size);
      const blob = new Blob([slice], { type: entry.mime || 'image/webp' });
      const url = URL.createObjectURL(blob);
      blobMap.set(`${prefix}${entry.name}`, url);
      count++;
    }
    if (onProgress) onProgress(count);
    return count;
  } catch {
    return 0;
  }
}

export async function preloadAssetPacks(onStatus) {
  if (packsReady) return blobMap.size;
  let loaded = 0;
  const [c1, c2] = await Promise.all([
    unpackBundle('assets/portraits.pack?v=1.0', 'assets/portraits/', (n) => { loaded += n; onStatus?.(loaded); }),
    unpackBundle('assets/icons.pack?v=1.0', 'assets/icons/', (n) => { loaded += n; onStatus?.(loaded); }),
  ]);
  packsReady = true;
  return c1 + c2;
}

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (blobMap.has(path)) return blobMap.get(path);
  return path;
}

export function getPackedCount() {
  return blobMap.size;
}
