/**
 * 《海风浪漫餐厅 · 重制典藏版》主入口控制器
 */

import { GameEngine, MAX_ENERGY } from './core/engine.js';
import { preloadAssetPacks, resolveAssetUrl } from './core/assets.js';
import { sound } from './core/sound.js';
import { CHARACTERS, STORIES } from './data/story.js';
import { MapView } from './ui/mapView.js';
import { BoardView } from './ui/boardView.js';
import { ModalManager } from './ui/modals.js';
import { showToast } from './ui/fx.js';

function fmtRegen(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

class App {
  constructor() {
    this.engine = new GameEngine();
    sound.setMuted(!!this.engine.state.muted);
    this.activeScreen = 'map'; // 'map' | 'board'
    this.vnQueue = null;
    this.vnIndex = 0;

    this.modals = new ModalManager(this.engine, () => this.refreshAll());

    this.mapView = new MapView(this.engine, {
      onEnterBoard: () => this.showScreen('board'),
      onOpenShop: () => this.modals.openShop(),
      onOpenDaily: () => this.modals.openDailyTasks(),
      onOpenAlbum: () => this.modals.openAlbum('generator'),
      onOpenPets: () => this.modals.openPets(),
      onPlayStory: (storyId) => this.playStory(storyId),
    });

    this.boardView = new BoardView(this.engine, {
      onBackMap: () => this.showScreen('map'),
      onOpenStorage: (tab) => this.modals.openStorage(tab),
      onOpenShop: () => this.modals.openShop(),
      onOpenChain: (chainId, itemId) => this.modals.openChain(chainId, itemId),
      onOpenPickChest: () => this.modals.openPickChest(),
    });

    this._bindAntiZoom();
    this._bindHud();
    this._bindVn();
    this._bindSplash();
    this._bindServiceWorker();

    this.engine.subscribe((evt) => {
      this.renderHud();
      if (evt.type === 'tick') {
        if (this.activeScreen === 'board') this.boardView.render();
      }
    });

    // 1 秒轻量心跳：更新体力倒计时、母体冷却、宝箱解封、气泡与橘子树自动产橘
    setInterval(() => {
      this.engine.tick(Date.now());
      this.renderHud();
      if (this.activeScreen === 'board') {
        this.boardView.tickTimers(Date.now());
      }
    }, 1000);
  }

  _bindHud() {
    document.getElementById('hud-level-btn').addEventListener('click', () => {
      sound.tap();
      if (this.engine.getDailyClaimableCount() > 0) {
        this.modals.openDailyTasks();
        return;
      }
      const s = this.engine.state;
      const nextLv = s.level + 1;
      const nextReward = nextLv % 5 === 0 ? '母体任选盒' : (nextLv % 2 === 0 ? '1级红/绿补给盒' : 'Lv.2 核心母体部件');
      showToast(`⭐ 当前 Lv.${s.level}（升至 Lv.${nextLv} 赠【${nextReward}】+25⚡+5💎）`, 2800);
    });
    document.getElementById('btn-hud-energy-plus').addEventListener('click', () => { sound.tap(); this.modals.openShop(); });
    document.getElementById('btn-hud-gem-plus').addEventListener('click', () => { sound.tap(); this.modals.openSettings(); });
    document.getElementById('btn-settings').addEventListener('click', () => { sound.tap(); this.modals.openSettings(); });
  }

  _bindVn() {
    this.vnOverlay = document.getElementById('vn-overlay');
    this.vnBox = document.getElementById('vn-box');
    this.vnPortrait = document.getElementById('vn-portrait');
    this.vnSpeaker = document.getElementById('vn-speaker');
    this.vnText = document.getElementById('vn-text');
    this.vnSkip = document.getElementById('vn-skip');

    this.vnBox.addEventListener('click', () => {
      sound.tap();
      this.vnIndex += 1;
      if (!this.vnQueue || this.vnIndex >= this.vnQueue.length) {
        this.vnOverlay.classList.remove('show');
        this.vnQueue = null;
        return;
      }
      this._renderVnStep();
    });

    this.vnSkip.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.tap();
      this.vnOverlay.classList.remove('show');
      this.vnQueue = null;
    });
  }

  playStory(storyId, force = false) {
    const lines = STORIES[storyId];
    if (!lines || !lines.length) return;
    if (!force && this.engine.state.seenStories[storyId]) return;
    this.engine.state.seenStories[storyId] = true;
    this.engine.emit({ type: 'story_seen', storyId });
    this.vnQueue = lines;
    this.vnIndex = 0;
    this._renderVnStep();
    this.vnOverlay.classList.add('show');
  }

  _renderVnStep() {
    const step = this.vnQueue?.[this.vnIndex];
    if (!step) return;
    const ch = CHARACTERS[step.speaker] || CHARACTERS.suwan;
    this.vnPortrait.src = resolveAssetUrl(ch.portrait);
    this.vnSpeaker.textContent = `${ch.name} · ${ch.role}`;
    this.vnSpeaker.style.background = ch.color;
    this.vnText.textContent = step.text;
  }

  async _bindSplash() {
    const splash = document.getElementById('splash-screen');
    const status = document.getElementById('splash-status');
    const btnStart = document.getElementById('btn-splash-start');

    const count = await preloadAssetPacks((n) => {
      status.textContent = `正在秒解图鉴资源包… (${n} 枚)`;
    });
    status.textContent = count > 0
      ? `✨ 全 ${count} 枚高清图鉴已载入内存 · 零延迟畅玩`
      : '✨ 潮汐湾海风餐厅已准备就绪';

    // 更新 HUD 与地图自绘高清图标（全部走内存 blob 秒出）
    document.getElementById('hud-ico-energy').src = resolveAssetUrl('assets/icons/energy_2.png');
    document.getElementById('hud-ico-coin').src = resolveAssetUrl('assets/icons/coin_1.png');
    document.getElementById('hud-ico-gem').src = resolveAssetUrl('assets/icons/gem_1.png');
    document.getElementById('side-ico-shop').src = resolveAssetUrl('assets/icons/chest_red_2.png');
    document.getElementById('side-ico-daily').src = resolveAssetUrl('assets/icons/ui_daily_parcel.png');
    document.getElementById('side-ico-album').src = resolveAssetUrl('assets/icons/gen_coffee_10.png');
    document.getElementById('side-ico-pets').src = resolveAssetUrl('assets/portraits/pet_naigai.png');
    document.getElementById('play-ico-merge').src = resolveAssetUrl('assets/icons/coffee_4.png');

    this.refreshAll(true);

    btnStart.addEventListener('click', () => {
      sound.init();
      sound.renovate();
      splash.classList.add('hidden');
      this.mapView.render(true);
      if (!this.engine.state.seenStories.intro) {
        setTimeout(() => this.playStory('intro'), 260);
      }
    });
  }

  _bindAntiZoom() {
    // 彻底屏蔽 iOS Safari / 微信内置浏览器双击缩放、双指页面缩放与视口锁死
    const stopZoom = (e) => { e.preventDefault(); };
    document.addEventListener('gesturestart', stopZoom, { passive: false });
    document.addEventListener('gesturechange', stopZoom, { passive: false });
    document.addEventListener('gestureend', stopZoom, { passive: false });
    document.addEventListener('dblclick', (e) => {
      if (!e.target.closest('input, textarea')) e.preventDefault();
    }, { passive: false });

    // 仅允许 #map-viewport 内部接收双指缩放，其余区域双指触控一律拦截防整页缩放锁死
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1 && !e.target.closest('#map-viewport')) {
        e.preventDefault();
      }
    }, { passive: false });
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1 && !e.target.closest('#map-viewport')) {
        e.preventDefault();
      }
    }, { passive: false });

    // 防止旧版 iOS WebKit 快速双击非表单区触发页面缩放（同时不阻塞按钮和棋盘连点）
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      const isInteractive = e.target.closest('button, input, textarea, .board-cell, .spot-pin, .world-node, .map-npc, .deco-choice, .order-req-item, .pick-card, .storage-slot, .chain-node, .vn-box');
      if (!isInteractive && now - lastTouchEnd <= 320) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    }, { passive: false });

    // 若浏览器仍发生微幅滚动偏移，立刻归零防锁死
    if (window.visualViewport) {
      const resetScroll = () => {
        if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
      };
      window.visualViewport.addEventListener('resize', resetScroll);
      window.visualViewport.addEventListener('scroll', resetScroll);
    }
  }

  _bindServiceWorker() {
    if ('serviceWorker' in navigator) {
      let reloaded = false;
      const hadCtrl = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadCtrl || reloaded) return;
        reloaded = true;
        location.reload();
      });
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }
  }

  showScreen(name) {
    this.activeScreen = name;
    document.getElementById('map-screen').classList.toggle('active', name === 'map');
    document.getElementById('board-screen').classList.toggle('active', name === 'board');
    if (name === 'map') {
      this.mapView.render(false);
    } else {
      this.boardView.render();
    }
    this.renderHud();
  }

  refreshAll(resetCamera = false) {
    this.renderHud();
    if (this.activeScreen === 'map') {
      this.mapView.render(resetCamera);
    } else {
      this.boardView.render();
    }
  }

  renderHud() {
    const s = this.engine.state;
    const needXp = this.engine.xpNeededForNextLevel(s.level);
    document.getElementById('hud-level-num').textContent = String(s.level);
    document.getElementById('hud-xp-fill').style.width = `${Math.min(100, Math.round((s.xp / needXp) * 100))}%`;
    document.getElementById('hud-xp-txt').textContent = `${s.xp}/${needXp}`;

    const energyVal = document.getElementById('hud-energy-val');
    energyVal.textContent = String(s.energy);
    energyVal.classList.toggle('compact', s.energy >= 1000);
    const regenMs = this.engine.getEnergyRegenRemainingMs();
    document.getElementById('hud-energy-sub').textContent = s.energy >= MAX_ENERGY ? '已满' : fmtRegen(regenMs);

    const coinVal = document.getElementById('hud-coin-val');
    coinVal.textContent = String(s.coins);
    coinVal.classList.toggle('compact', s.coins >= 10000);

    const gemVal = document.getElementById('hud-gem-val');
    gemVal.textContent = String(s.gems);
    gemVal.classList.toggle('compact', s.gems >= 10000);
  }
}

window.__GH_APP__ = new App();
