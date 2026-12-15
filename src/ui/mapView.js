/**
 * 一级全景世界大地图 + 二级可缩放平移分层实景装修地图视图
 */

import { AREAS, WORLD_MAP_IMAGE, STYLES_META, getAreaById, getSpotById, getTotalSpotsCount } from '../data/maps.js';
import { CHARACTERS } from '../data/story.js';
import { ITEMS } from '../data/items.js';
import { resolveAssetUrl } from '../core/assets.js';
import { sound } from '../core/sound.js';
import { showToast, spawnFloatText, spawnSparkles } from './fx.js';

const CANVAS_W = 960;
const CANVAS_H = 540;

export class MapView {
  constructor(engine, callbacks) {
    this.engine = engine;
    this.cb = callbacks; // { onEnterBoard, onOpenShop, onOpenAlbum, onOpenPets, onPlayStory }
    this.mode = 'area'; // 'world' | 'area'
    this.areaId = engine.state.currentAreaId || 'area_1';
    this.previewSpotId = null;
    this.previewStyle = 'blue';

    // 摄像机平移与缩放状态（杜绝 iOS 双击残留 pointer 导致缩小/锁死）
    this.scale = 1.25;
    this.tx = 0;
    this.ty = 0;
    this._dragging = false;
    this._dragMoved = false;
    this._activePointerId = null;
    this._startX = 0;
    this._startY = 0;
    this._startTx = 0;
    this._startTy = 0;
    this._pinching = false;
    this._pinchDist = 0;

    this._bindElements();
    this._bindGestures();
  }

  _bindElements() {
    this.viewport = document.getElementById('map-viewport');
    this.canvas = document.getElementById('map-canvas');
    this.btnTier = document.getElementById('btn-map-tier');
    this.badgeArea = document.getElementById('map-area-badge');
    this.panHint = document.getElementById('map-pan-hint');
    this.btnZoomIn = document.getElementById('btn-zoom-in');
    this.btnZoomOut = document.getElementById('btn-zoom-out');
    this.btnZoomReset = document.getElementById('btn-zoom-reset');
    this.bottomDock = document.getElementById('map-bottom-dock');
    this.questCard = document.getElementById('map-quest-card');
    this.btnPlayMerge = document.getElementById('btn-play-merge');
    this.playReadyBadge = document.getElementById('play-ready-badge');
    this.decoBar = document.getElementById('decorator-bar');
    this.shopDot = document.getElementById('map-shop-dot');
    this.dailyDot = document.getElementById('map-daily-dot');
    this.regionStrip = document.getElementById('world-region-strip');
    this.ambientEl = document.getElementById('map-ambient');
    this._ambientMode = null;

    this.btnTier.addEventListener('click', () => {
      sound.tap();
      this.previewSpotId = null;
      this.mode = this.mode === 'world' ? 'area' : 'world';
      this.engine.state.viewMode = this.mode;
      this.render(true);
    });

    this.btnZoomIn.addEventListener('click', () => { sound.tap(); this._zoomBy(1.22); });
    this.btnZoomOut.addEventListener('click', () => { sound.tap(); this._zoomBy(0.82); });
    this.btnZoomReset.addEventListener('click', () => { sound.tap(); this._fitCameraCenter(true); });

    this.btnPlayMerge.addEventListener('click', () => {
      sound.tap();
      this.previewSpotId = null;
      this.cb.onEnterBoard();
    });

    document.getElementById('btn-map-shop').addEventListener('click', () => { sound.tap(); this.cb.onOpenShop(); });
    document.getElementById('btn-map-daily').addEventListener('click', () => { sound.tap(); this.cb.onOpenDaily(); });
    document.getElementById('btn-map-album').addEventListener('click', () => { sound.tap(); this.cb.onOpenAlbum(); });
    document.getElementById('btn-map-pets').addEventListener('click', () => { sound.tap(); this.cb.onOpenPets(); });
  }

  _bindGestures() {
    const vp = this.viewport;

    const resetDrag = () => {
      this._dragging = false;
      this._activePointerId = null;
    };

    vp.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });

    // 单指平滑拖拽（仅跟踪唯一主指针，彻底杜绝双击误触发双指缩放与锁死）
    vp.addEventListener('pointerdown', (e) => {
      if (this._pinching) return;
      if (e.target.closest('button') || e.target.closest('.spot-pin') || e.target.closest('.world-node') || e.target.closest('.map-npc')) {
        return;
      }
      if (!e.isPrimary) return;
      resetDrag();
      try { vp.setPointerCapture(e.pointerId); } catch {}
      this._activePointerId = e.pointerId;
      this._dragging = true;
      this._dragMoved = false;
      this._startX = e.clientX;
      this._startY = e.clientY;
      this._startTx = this.tx;
      this._startTy = this.ty;
    });

    vp.addEventListener('pointermove', (e) => {
      if (this._pinching || !this._dragging || e.pointerId !== this._activePointerId) return;
      const dx = e.clientX - this._startX;
      const dy = e.clientY - this._startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) this._dragMoved = true;
      this.tx = this._startTx + dx;
      this.ty = this._startTy + dy;
      this._clampTransform();
      this._applyTransform(false);
    });

    const endPtr = (e) => {
      if (e && e.pointerId !== undefined && this._activePointerId !== null && e.pointerId !== this._activePointerId) return;
      resetDrag();
    };
    vp.addEventListener('pointerup', endPtr);
    vp.addEventListener('pointercancel', endPtr);
    vp.addEventListener('lostpointercapture', resetDrag);
    window.addEventListener('pointerup', resetDrag);
    window.addEventListener('pointercancel', resetDrag);
    window.addEventListener('blur', resetDrag);

    // 真实双指捏合缩放（严格基于原生同时双触点 e.touches.length === 2，双击绝不会触发）
    vp.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        resetDrag();
        this._pinching = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        this._pinchDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
      }
    }, { passive: false });

    vp.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && this._pinching) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        if (this._pinchDist > 16 && dist > 16) {
          const ratio = Math.max(0.85, Math.min(1.18, dist / this._pinchDist));
          this._zoomBy(ratio);
          this._pinchDist = dist;
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      if (e.touches.length < 2) {
        this._pinching = false;
        this._pinchDist = 0;
      }
    };
    vp.addEventListener('touchend', endTouch);
    vp.addEventListener('touchcancel', endTouch);

    vp.addEventListener('wheel', (e) => {
      e.preventDefault();
      this._zoomBy(e.deltaY < 0 ? 1.12 : 0.9);
    }, { passive: false });
  }

  _getMinScale() {
    const vw = this.viewport.clientWidth || 390;
    const vh = this.viewport.clientHeight || 720;
    // 确保全景 960x540 画布铺满整个手机视口高度，绝不露出空白黑边！
    return Math.max(vh / CANVAS_H, vw / CANVAS_W);
  }

  _clampTransform() {
    const vw = this.viewport.clientWidth || 390;
    const vh = this.viewport.clientHeight || 720;
    const minS = this._getMinScale();
    const maxS = minS * 2.1;
    if (!Number.isFinite(this.scale)) this.scale = minS;
    if (!Number.isFinite(this.tx)) this.tx = 0;
    if (!Number.isFinite(this.ty)) this.ty = 0;
    this.scale = Math.max(minS, Math.min(maxS, this.scale));
    const sw = CANVAS_W * this.scale;
    const sh = CANVAS_H * this.scale;
    const minTx = Math.min(0, vw - sw);
    const minTy = Math.min(0, vh - sh);
    this.tx = Math.max(minTx, Math.min(0, this.tx));
    this.ty = Math.max(minTy, Math.min(0, this.ty));
  }

  _applyTransform(animate = false) {
    this.canvas.style.transition = animate ? 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    this.canvas.style.transform = `translate3d(${this.tx}px, ${this.ty}px, 0) scale(${this.scale})`;
    this.canvas.style.setProperty('--map-scale', String(this.scale));
  }

  _fitCameraCenter(animate = false, focusPctX = 50, focusPctY = 50, zoomBoost = 1.04) {
    const vw = this.viewport.clientWidth || 390;
    const vh = this.viewport.clientHeight || 720;
    this.scale = this._getMinScale() * zoomBoost;
    this.tx = vw * 0.5 - (CANVAS_W * (focusPctX / 100)) * this.scale;
    this.ty = vh * 0.5 - (CANVAS_H * (focusPctY / 100)) * this.scale;
    this._clampTransform();
    this._applyTransform(animate);
  }

  _zoomBy(factor) {
    const vw = this.viewport.clientWidth || 390;
    const vh = this.viewport.clientHeight || 720;
    const oldScale = this.scale;
    const cx = (vw * 0.5 - this.tx) / oldScale;
    const cy = (vh * 0.5 - this.ty) / oldScale;
    this.scale = oldScale * factor;
    this._clampTransform();
    this.tx = vw * 0.5 - cx * this.scale;
    this.ty = vh * 0.5 - cy * this.scale;
    this._clampTransform();
    this._applyTransform(false);
  }

  openWorldMap() {
    this.mode = 'world';
    this.previewSpotId = null;
    this.render(true);
  }

  openAreaMap(areaId, focusSpotId = null) {
    this.mode = 'area';
    this.areaId = areaId;
    this.engine.state.currentAreaId = areaId;
    this.previewSpotId = null;
    this.render(true);
    if (focusSpotId) {
      const found = getSpotById(focusSpotId);
      if (found) {
        this._fitCameraCenter(true, found.spot.pin.x, found.spot.pin.y);
      }
    }
  }

  render(resetCamera = false) {
    const s = this.engine.state;
    const totalDone = this.engine.getTotalRenovatedCount();
    const totalAll = getTotalSpotsCount();

    // 每日免费体力箱 & 每日委托红点提醒
    const freeClaimed = (s.shopBought['shop_free_energy_chest'] || 0) >= 1;
    this.shopDot.style.display = freeClaimed ? 'none' : 'flex';
    const dailyReady = this.engine.getDailyClaimableCount();
    if (this.dailyDot) {
      this.dailyDot.style.display = dailyReady > 0 ? 'flex' : 'none';
      this.dailyDot.textContent = String(dailyReady);
    }

    // 右下角「合成」按钮上的可交付订单角标
    const readyCount = s.orders.filter((o) => this.engine.getOrderFulfillment(o).ready).length;
    if (readyCount > 0) {
      this.playReadyBadge.style.display = 'block';
      this.playReadyBadge.textContent = `✓ ${readyCount}单可交`;
    } else {
      this.playReadyBadge.style.display = 'none';
    }

    if (this.mode === 'world') {
      this._syncAmbient('petal');
      this._renderWorldPanorama(totalDone, totalAll, resetCamera);
    } else {
      const area = getAreaById(this.areaId);
      this._syncAmbient(area.isSeasonal ? 'snow' : 'petal');
      this._renderAreaEstate(resetCamera);
    }

    this._renderQuestCard();
    this._renderDecoratorBar();
  }

  _syncAmbient(kind) {
    if (!this.ambientEl || this._ambientMode === kind) return;
    this._ambientMode = kind;
    let html = '';
    const count = kind === 'snow' ? 18 : 10;
    for (let i = 0; i < count; i++) {
      const left = Math.round(Math.random() * 100);
      const sz = kind === 'snow' ? (4 + Math.random() * 5) : (7 + Math.random() * 5);
      const dur = (7 + Math.random() * 7).toFixed(1);
      const delay = (-Math.random() * 10).toFixed(1);
      const drift = Math.round((Math.random() - 0.5) * 70);
      html += `<span class="amb-particle ${kind}" style="left:${left}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;--drift:${drift}px;"></span>`;
    }
    this.ambientEl.innerHTML = html;
  }

  _renderWorldPanorama(totalDone, totalAll, resetCamera) {
    this.btnTier.className = 'map-tier-pill world-active';
    this.btnTier.innerHTML = '🏡 回餐厅';
    this.badgeArea.innerHTML = `<span>🗺️ 潮汐湾全景</span><span class="prog-chip">${totalDone}/${totalAll}</span>`;
    this.panHint.textContent = '👆 拖动海湾全景 · 点任意地标进入二级实景';

    const nodesHtml = AREAS.map((area) => {
      const unlocked = this.engine.isAreaUnlocked(area.id);
      const prog = this.engine.getAreaProgress(area.id);
      const isCurrent = area.id === this.areaId;
      const cls = [
        'world-node',
        unlocked ? 'unlocked' : 'locked',
        isCurrent ? 'current' : '',
        area.isSeasonal ? 'seasonal' : '',
      ].filter(Boolean).join(' ');
      const subText = unlocked
        ? (prog.done === prog.total ? '✨ 已全竣工' : `翻新 ${prog.done}/${prog.total}`)
        : `🔒 再修 ${Math.max(1, area.unlockMinRenovated - totalDone)} 处`;
      return `
        <div class="${cls}" data-area-id="${area.id}" style="left:${area.worldPos.x}%;top:${area.worldPos.y}%;">
          <div class="world-node-card">
            <div class="world-node-num">${area.isSeasonal ? '🎄' : area.index}</div>
            <div class="world-node-info">
              <div class="world-node-title">${area.name}</div>
              <div class="world-node-sub">${subText}</div>
            </div>
          </div>
          ${unlocked ? '<div class="world-node-pin"></div>' : ''}
        </div>
      `;
    }).join('');

    this.canvas.innerHTML = `
      <img class="map-base-img" src="${WORLD_MAP_IMAGE}" alt="海湾全景世界大地图" draggable="false" />
      ${nodesHtml}
    `;

    // 底部 5 大海湾快捷漫游条
    this.regionStrip.classList.add('show');
    this.regionStrip.innerHTML = AREAS.map((area) => {
      const unlocked = this.engine.isAreaUnlocked(area.id);
      const active = area.id === this.areaId;
      return `<button class="region-chip ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}" data-jump-area="${area.id}">${area.isSeasonal ? '🎄' : `${area.index}.`} ${area.name}${unlocked ? '' : ' 🔒'}</button>`;
    }).join('');

    this.regionStrip.querySelectorAll('[data-jump-area]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aid = btn.dataset.jumpArea;
        const area = getAreaById(aid);
        sound.tap();
        this._fitCameraCenter(true, area.worldPos.x, area.worldPos.y);
        if (this.engine.isAreaUnlocked(aid)) {
          this.areaId = aid;
          showToast(`📍 已定位「${area.name}」— 轻点地标进入二级实景！`, 1800);
          this.regionStrip.querySelectorAll('.region-chip').forEach((c) => c.classList.toggle('active', c.dataset.jumpArea === aid));
        } else {
          showToast(`🔒 累计翻新 ${area.unlockMinRenovated} 处解锁「${area.name}」`, 2200);
        }
      });
    });

    this.canvas.querySelectorAll('.world-node').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const aid = el.dataset.areaId;
        const area = getAreaById(aid);
        if (!this.engine.isAreaUnlocked(aid)) {
          sound.error();
          showToast(`🔒 累计翻新 ${area.unlockMinRenovated} 处后解锁「${area.name}」！`);
          return;
        }
        sound.tap();
        this.openAreaMap(aid);
      });
    });

    if (resetCamera) {
      const cur = getAreaById(this.areaId);
      const cx = cur.id === 'area_1' ? 26.1 : cur.worldPos.x;
      const cy = cur.id === 'area_1' ? 54 : cur.worldPos.y;
      this._fitCameraCenter(false, cx, cy, 1.0);
    }
  }

  _renderAreaEstate(resetCamera) {
    const s = this.engine.state;
    const area = getAreaById(this.areaId);
    const prog = this.engine.getAreaProgress(area.id);
    const allDone = prog.done === prog.total;
    const coinImg = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />`;

    this.regionStrip.classList.remove('show');
    this.btnTier.className = 'map-tier-pill';
    this.btnTier.innerHTML = '🗺️ 全景图';
    this.badgeArea.innerHTML = `<span>🏡 ${area.name}</span><span class="prog-chip">${prog.done}/${prog.total}</span>`;
    this.panHint.textContent = '👆 左右平移 · 点击发光按钮三选一实景翻新';

    // === 真正的部位级分层揭幕渲染 ===
    let revealHtml = '';
    if (allDone && !this.previewSpotId) {
      const activeStyle = s.areaStyle[area.id] || 'blue';
      const imgUrl = area.renovatedImages[activeStyle] || area.renovatedImages.blue;
      const filt = area.styleFilters?.[activeStyle] || 'none';
      revealHtml = `<img class="map-layer-img" src="${imgUrl}" style="filter:${filt};" alt="${area.name}" draggable="false" />`;
    } else {
      for (const spot of area.spots) {
        const isPreviewing = this.previewSpotId === spot.id;
        const styleId = isPreviewing ? this.previewStyle : s.renovated[spot.id];
        if (!styleId) continue;
        const imgUrl = area.renovatedImages[styleId] || area.renovatedImages.blue;
        const filt = area.styleFilters?.[styleId] || 'none';
        const { cx, cy, rx, ry } = spot.mask;
        const maskCss = `radial-gradient(ellipse ${rx}% ${ry}% at ${cx}% ${cy}%, #000 62%, transparent 100%)`;
        revealHtml += `
          <div class="map-reveal-layer" style="-webkit-mask-image:${maskCss};mask-image:${maskCss};">
            <img class="map-layer-img" src="${imgUrl}" style="filter:${filt};" alt="${spot.name}" draggable="false" />
          </div>
        `;
      }
    }

    // 活体角色与萌宠
    const npcsHtml = (area.npcs || []).map((npc) => {
      const ch = CHARACTERS[npc.id];
      if (!ch) return '';
      return `
        <div class="map-npc" data-npc="${npc.id}" style="left:${npc.x}%;top:${npc.y}%;">
          <div class="map-npc-avatar"><img src="${resolveAssetUrl(ch.portrait)}" alt="${ch.name}" /></div>
          <div class="map-npc-tag">${ch.name}</div>
        </div>
      `;
    }).join('');

    // 6 处交互式装修热点图钉
    const pinsHtml = area.spots.map((spot) => {
      const doneStyle = s.renovated[spot.id];
      const affordable = !doneStyle && s.coins >= spot.cost;
      const selected = this.previewSpotId === spot.id;
      const cls = ['spot-pin', doneStyle ? 'done' : (affordable ? 'affordable' : ''), selected ? 'selected' : ''].filter(Boolean).join(' ');
      const text = doneStyle
        ? `🎨 换风格`
        : `✨ ${spot.name} · ${coinImg}${spot.cost}`;
      return `
        <div class="${cls}" data-spot-id="${spot.id}" style="left:${spot.pin.x}%;top:${spot.pin.y}%;">
          <div class="spot-pin-btn">${text}</div>
        </div>
      `;
    }).join('');

    // 若正在预览三选一，在该部位上叠加金色聚光虚线选区环！
    let previewRingHtml = '';
    if (this.previewSpotId) {
      const pSpot = area.spots.find((sp) => sp.id === this.previewSpotId);
      if (pSpot) {
        previewRingHtml = `<div class="spot-preview-ring" style="left:${pSpot.mask.cx}%;top:${pSpot.mask.cy}%;width:${pSpot.mask.rx * 1.45}%;height:${pSpot.mask.ry * 1.45}%;"></div>`;
      }
    }

    this.canvas.innerHTML = `
      <img class="map-base-img" src="${area.ruinedImage}" alt="${area.name}翻新前" draggable="false" />
      ${revealHtml}
      ${previewRingHtml}
      ${npcsHtml}
      ${pinsHtml}
    `;

    this.canvas.querySelectorAll('.spot-pin').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const sid = el.dataset.spotId;
        const found = getSpotById(sid);
        if (!found) return;
        sound.tap();
        this.previewSpotId = sid;
        this.previewStyle = s.renovated[sid] || s.areaStyle[area.id] || 'blue';
        this._fitCameraCenter(true, found.spot.pin.x, found.spot.pin.y);
        this.render(false);
      });
    });

    this.canvas.querySelectorAll('.map-npc').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const npcId = el.dataset.npc;
        const npcObj = (area.npcs || []).find((n) => n.id === npcId);
        const ch = CHARACTERS[npcId];
        if (!ch) return;
        sound.tap();
        if (npcId === 'naigai' || npcId === 'buding') {
          this.cb.onOpenPets();
        } else if (npcObj) {
          showToast(`${ch.name}：${npcObj.line}`, 3200);
        }
      });
    });

    if (resetCamera) {
      const nextSpot = area.spots.find((sp) => !s.renovated[sp.id]) || area.spots[1];
      this._fitCameraCenter(false, nextSpot.pin.x, nextSpot.pin.y);
    }
  }

  _renderQuestCard() {
    const task = this.engine.getNextPriorityTask();
    if (!task) {
      this.questCard.innerHTML = `
        <div class="quest-info">
          <div class="quest-day">👑 全海湾竣工大师</div>
          <div class="quest-name">五大区域 30 处翻新已全部完工！</div>
          <div class="quest-cost">可随时进二级地图免费切换三套风格</div>
        </div>
      `;
      return;
    }
    const { area, spot } = task;
    const canAfford = this.engine.state.coins >= spot.cost;
    const rewardName = spot.reward?.item ? ITEMS[spot.reward.item]?.name : '';
    const coinImg = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />`;
    this.questCard.innerHTML = `
      <div class="quest-info">
        <div class="quest-day">📋 第 ${spot.day} 天 · ${area.name}${rewardName ? ` · 奖${rewardName}` : ''}</div>
        <div class="quest-name">${spot.name}</div>
        <div class="quest-cost">需 ${coinImg} ${spot.cost}（当前 ${this.engine.state.coins}${canAfford ? ' · 已够！' : ''}）</div>
      </div>
      <button id="btn-quest-go" class="gh-btn ${canAfford ? 'gh-btn-green' : 'gh-btn-gold'} gh-btn-sm">${canAfford ? '去翻新' : '查看'}</button>
    `;
    const btn = document.getElementById('btn-quest-go');
    if (btn) {
      btn.addEventListener('click', () => {
        sound.tap();
        if (this.mode !== 'area' || this.areaId !== area.id) {
          this.openAreaMap(area.id, spot.id);
        } else {
          this._fitCameraCenter(true, spot.pin.x, spot.pin.y);
        }
        this.previewSpotId = spot.id;
        this.previewStyle = this.engine.state.areaStyle[area.id] || 'blue';
        this.render(false);
      });
    }
  }

  _renderDecoratorBar() {
    if (!this.previewSpotId || this.mode !== 'area') {
      this.decoBar.classList.remove('show');
      this.bottomDock.style.display = 'flex';
      return;
    }
    const found = getSpotById(this.previewSpotId);
    if (!found) {
      this.decoBar.classList.remove('show');
      this.bottomDock.style.display = 'flex';
      return;
    }
    const { spot } = found;
    const s = this.engine.state;
    const isDone = !!s.renovated[spot.id];
    const canAfford = isDone || s.coins >= spot.cost;
    const rewardDef = spot.reward?.item ? ITEMS[spot.reward.item] : null;

    this.bottomDock.style.display = 'none';
    this.decoBar.classList.add('show');
    this.decoBar.innerHTML = `
      <div class="deco-head">
        <div class="deco-title">✨ ${spot.name} · 实时预览三套风格</div>
        <span style="font-size:11px;font-weight:800;color:#C86614;">${isDone ? '已装修 · 免费切换' : (rewardDef ? `完工赠 ${rewardDef.name}` : '')}</span>
      </div>
      <div class="deco-choices">
        ${spot.choices.map((ch) => {
          const meta = STYLES_META[ch.style];
          const active = this.previewStyle === ch.style;
          return `
            <div class="deco-choice ${active ? 'active' : ''}" data-style="${ch.style}">
              <div class="sw" style="background:${meta.color};">${meta.emoji}</div>
              <div class="nm">${ch.label}</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="deco-actions">
        <button id="btn-deco-cancel" class="gh-btn gh-btn-cream">取消</button>
        <button id="btn-deco-confirm" class="gh-btn ${canAfford ? 'gh-btn-green' : 'gh-btn-gold'}">
          ${isDone ? '✓ 切换为此风格' : (canAfford ? `✓ 确认装修 (<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />${spot.cost})` : `差 ${spot.cost - s.coins} 金币 · 去合成`)}
        </button>
      </div>
    `;

    this.decoBar.querySelectorAll('.deco-choice').forEach((el) => {
      el.addEventListener('click', () => {
        sound.tap();
        this.previewStyle = el.dataset.style;
        this.render(false);
      });
    });

    document.getElementById('btn-deco-cancel').addEventListener('click', () => {
      sound.tap();
      this.previewSpotId = null;
      this.render(false);
    });

    document.getElementById('btn-deco-confirm').addEventListener('click', (e) => {
      if (!canAfford) {
        sound.error();
        showToast('金币还差一点，去后厨完成一单顾客订单就够啦！');
        this.previewSpotId = null;
        this.cb.onEnterBoard();
        return;
      }
      const res = this.engine.renovateSpot(spot.id, this.previewStyle);
      if (!res.ok) return;
      sound.renovate();
      const r = e.currentTarget.getBoundingClientRect();
      spawnSparkles(r.left + r.width / 2, r.top - 40, ['#FFE15B', '#52E06B', '#FF789C', '#59C8FF'], 18);
      spawnFloatText(r.left + r.width / 2, r.top - 60, res.restyled ? '🎨 风格焕新！' : `✨ ${spot.name} 翻新完工！`, '#FFE46B');
      this.previewSpotId = null;
      this.render(false);

      if (res.newlyUnlockedAreas?.length) {
        showToast(`🗺️ 新地图解锁：${res.newlyUnlockedAreas.map((a) => a.name).join('、')}！快去全景地图看看！`, 3400);
      } else if (res.rewardItem) {
        showToast(`🎁 完工礼「${ITEMS[res.rewardItem].name}」已送入厨房待领队列！`, 2800);
      }
      if (!res.restyled && res.storyId) {
        this.cb.onPlayStory(res.storyId);
      }
    });
  }
}
