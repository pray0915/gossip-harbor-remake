/**
 * 轻提示 Toast、飘字与礼花粒子特效层
 */

let toastTimer = null;

export function showToast(msg, duration = 2200) {
  const el = document.getElementById('toast-bar');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, duration);
}

export function spawnFloatText(clientX, clientY, text, color = '#FFF') {
  const layer = document.getElementById('fx-layer');
  const shell = document.getElementById('app-shell');
  if (!layer || !shell) return;
  const rect = shell.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'fx-float-text';
  el.textContent = text;
  el.style.left = `${Math.max(36, Math.min(rect.width - 36, clientX - rect.left))}px`;
  el.style.top = `${Math.max(56, Math.min(rect.height - 56, clientY - rect.top))}px`;
  el.style.color = color;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 980);
}

export function spawnSparkles(clientX, clientY, colors = ['#FFE15B', '#52E06B', '#FF789C', '#59C8FF'], count = 10) {
  const layer = document.getElementById('fx-layer');
  const shell = document.getElementById('app-shell');
  if (!layer || !shell) return;
  const rect = shell.getBoundingClientRect();
  const cx = clientX - rect.left;
  const cy = clientY - rect.top;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'fx-sparkle';
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const dist = 24 + Math.random() * 34;
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 680);
  }
}
