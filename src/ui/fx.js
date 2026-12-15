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

export function spawnFlyingIcons(fromX, fromY, targetElId, imgSrc, count = 4) {
  const layer = document.getElementById('fx-layer');
  const shell = document.getElementById('app-shell');
  const target = document.getElementById(targetElId);
  if (!layer || !shell || !target) return;
  const sRect = shell.getBoundingClientRect();
  const tRect = target.getBoundingClientRect();
  const sx = fromX - sRect.left;
  const sy = fromY - sRect.top;
  const tx = tRect.left + tRect.width / 2 - sRect.left;
  const ty = tRect.top + tRect.height / 2 - sRect.top;

  for (let i = 0; i < count; i++) {
    const img = document.createElement('img');
    img.className = 'fx-fly-coin';
    img.src = imgSrc;
    const jx = (Math.random() - 0.5) * 28;
    const jy = (Math.random() - 0.5) * 18;
    img.style.left = `${sx + jx}px`;
    img.style.top = `${sy + jy}px`;
    img.style.setProperty('--tx', `${tx - (sx + jx)}px`);
    img.style.setProperty('--ty', `${ty - (sy + jy)}px`);
    img.style.animationDelay = `${i * 55}ms`;
    layer.appendChild(img);
    setTimeout(() => {
      img.remove();
      if (i === count - 1) {
        target.classList.remove('hud-pulse');
        void target.offsetWidth;
        target.classList.add('hud-pulse');
      }
    }, 620 + i * 55);
  }
}
