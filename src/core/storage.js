/**
 * 本地持久化存储与存档导出/导入（完全独立 key，不影响旧版游戏存档）
 */

const SAVE_KEY = 'gossip_harbor_remake_save_v1';

export function loadSavedState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGameState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

export function clearSavedState() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {}
}

export function exportSaveCode(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return 'GH2:' + btoa(bin);
}

export function importSaveCode(code) {
  const clean = String(code || '').trim();
  if (!clean.startsWith('GH2:')) return null;
  try {
    const bin = atob(clean.slice(4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || !Array.isArray(parsed.board)) return null;
    return parsed;
  } catch {
    return null;
  }
}
