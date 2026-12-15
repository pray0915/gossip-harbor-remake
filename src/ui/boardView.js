/**
 * 商业级 7×9 合成厨房棋盘视图
 * - 丝滑 Pointer 拖拽 + 绿色磁吸可合高亮（含蛛网解封与工具拖拽目标高亮）
 * - 智能防误触：1级可合宝箱 & 可合货币「单击选中看提示，再点开启/领取」；激活母体单击直接产棋！
 * - 实时无闪烁倒计时刷新（母体冷却、宝箱解封、合成惊喜气泡）
 */

import { ITEMS, CHAINS, getNextLevelItemId } from '../data/items.js';
import { CHARACTERS, CUSTOMER_QUIPS } from '../data/story.js';
import { BOARD_SIZE } from '../core/engine.js';
import { resolveAssetUrl } from '../core/assets.js';
import { sound } from '../core/sound.js';
import { showToast, spawnFloatText, spawnSparkles, spawnFlyingIcons } from './fx.js';

function fmtMs(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export class BoardView {
  constructor(engine, callbacks) {
    this.engine = engine;
    this.cb = callbacks; // { onBackMap, onOpenStorage, onOpenShop, onOpenChain, onOpenPickChest }
    this.selectedIdx = -1;
    this._popIndices = new Set();
    this._flyOrigins = new Map(); // toIdx -> { dx, dy }
    this._hintPair = null;
    this._lastInteractTs = Date.now();

    // 拖拽状态
    this._drag = null; // { fromIdx, pointerId, startX, startY, active, hoverIdx }
    this._cellEls = [];

    this._bindElements();
    this._buildGrid();
    this._bindBoardPointers();
  }

  _bindElements() {
    this.guideEl = document.getElementById('board-guide-strip');
    this.ordersEl = document.getElementById('orders-strip');
    this.queueBtn = document.getElementById('btn-reward-queue');
    this.raveDotsEl = document.getElementById('rave-dots');
    this.multBtn = document.getElementById('btn-energy-mult');
    this.boardEl = document.getElementById('merge-board');
    this.ghostEl = document.getElementById('drag-ghost');
    this.inspectorEl = document.getElementById('board-inspector');
    this.btnBackMap = document.getElementById('btn-dock-map');
    this.btnWorkshop = document.getElementById('btn-dock-workshop');
    this.btnBag = document.getElementById('btn-dock-bag');
    this.btnShop = document.getElementById('btn-dock-shop');

    this.queueBtn.addEventListener('click', (e) => {
      this._touchActivity();
      const res = this.engine.claimRewardQueue();
      if (!res.ok) {
        if (res.message) { sound.error(); showToast(res.message); }
        return;
      }
      sound.spawn();
      this._popIndices.add(res.idx);
      const r = e.currentTarget.getBoundingClientRect();
      spawnFloatText(r.left + r.width / 2, r.top, `🎁 ${ITEMS[res.itemId].name}`, '#FFE15B');
      this.selectedIdx = res.idx;
      this.render();
    });

    this.multBtn.addEventListener('click', () => {
      this._touchActivity();
      sound.tap();
      const m = this.engine.cycleEnergyMultiplier();
      const desc = m === 1 ? '×1 标准产出（1⚡/次）' : (m === 2 ? '×2 倍增开启（2⚡/次，直出 Lv.2+！）' : '×4 超级倍增（4⚡/次，直出 Lv.3+！）');
      showToast(`⚡ 能量倍增：${desc}`, 2000);
      this.renderRibbon();
    });

    this.btnBackMap.addEventListener('click', () => { sound.tap(); this.cb.onBackMap(); });
    this.btnWorkshop.addEventListener('click', () => { sound.tap(); this.cb.onOpenStorage('workshop'); });
    this.btnBag.addEventListener('click', () => { sound.tap(); this.cb.onOpenStorage('bag'); });
    this.btnShop.addEventListener('click', () => { sound.tap(); this.cb.onOpenShop(); });
  }

  _buildGrid() {
    this.boardEl.innerHTML = '';
    this._cellEls = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      const r = Math.floor(i / 7);
      const c = i % 7;
      const cell = document.createElement('div');
      cell.className = `board-cell${(r + c) % 2 === 1 ? ' alt' : ''}`;
      cell.dataset.idx = String(i);
      this.boardEl.appendChild(cell);
      this._cellEls.push(cell);
    }
  }

  _touchActivity() {
    this._lastInteractTs = Date.now();
    if (this._hintPair) {
      this._hintPair.forEach((i) => this._cellEls[i]?.classList.remove('hint-pair'));
      this._hintPair = null;
    }
  }

  _bindBoardPointers() {
    const cleanupDrag = () => {
      if (!this._drag) return;
      const oldIdx = this._drag.fromIdx;
      this._drag = null;
      this.ghostEl.style.display = 'none';
      this._clearTargetHighlights();
      this._cellEls[oldIdx]?.classList.remove('dragging');
    };

    this.boardEl.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });

    this.boardEl.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });

    this.boardEl.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      cleanupDrag();
      const cell = e.target.closest('.board-cell');
      if (!cell) return;
      this._touchActivity();
      const idx = Number(cell.dataset.idx);
      const p = this.engine.state.board[idx];
      if (!p) {
        this.selectedIdx = -1;
        this.renderInspector();
        this._syncSelectionHighlight();
        return;
      }
      try { this.boardEl.setPointerCapture(e.pointerId); } catch {}
      const movable = !p.cobweb && !p.ice && !p.bubble;
      this._drag = {
        fromIdx: idx,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        movable,
        active: false,
        hoverIdx: -1,
      };
    });

    this.boardEl.addEventListener('pointermove', (e) => {
      const d = this._drag;
      if (!d || d.pointerId !== e.pointerId || !d.movable) return;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      if (!d.active && dist >= 7) {
        d.active = true;
        const p = this.engine.state.board[d.fromIdx];
        if (p) {
          this._cellEls[d.fromIdx].classList.add('dragging');
          this.ghostEl.innerHTML = `<img src="${resolveAssetUrl(ITEMS[p.itemId].icon)}" alt="" />`;
          this.ghostEl.style.display = 'block';
          this._highlightValidTargets(d.fromIdx);
        }
      }
      if (d.active) {
        this.ghostEl.style.left = `${e.clientX}px`;
        this.ghostEl.style.top = `${e.clientY}px`;
        const hit = this._cellIndexFromPoint(e.clientX, e.clientY);
        d.hoverIdx = hit;
      }
    });

    const finishDrag = (e) => {
      const d = this._drag;
      if (!d || d.pointerId !== e.pointerId) return;
      cleanupDrag();

      if (d.active) {
        const targetIdx = this._cellIndexFromPoint(e.clientX, e.clientY);
        if (targetIdx !== -1 && targetIdx !== d.fromIdx) {
          this._handleDrop(d.fromIdx, targetIdx, e.clientX, e.clientY);
        }
      } else {
        this._handleTap(d.fromIdx, e.clientX, e.clientY);
      }
    };

    this.boardEl.addEventListener('pointerup', finishDrag);
    this.boardEl.addEventListener('pointercancel', cleanupDrag);
    this.boardEl.addEventListener('lostpointercapture', cleanupDrag);
    window.addEventListener('pointercancel', cleanupDrag);
    window.addEventListener('blur', cleanupDrag);
  }

  _cellIndexFromPoint(clientX, clientY) {
    const rect = this.boardEl.getBoundingClientRect();
    const pad = 6;
    const x = clientX - rect.left - pad;
    const y = clientY - rect.top - pad;
    const innerW = rect.width - pad * 2;
    const innerH = rect.height - pad * 2;
    if (x < 0 || y < 0 || x >= innerW || y >= innerH) return -1;
    const col = Math.min(6, Math.floor((x / innerW) * 7));
    const row = Math.min(8, Math.floor((y / innerH) * 9));
    return row * 7 + col;
  }

  _highlightValidTargets(fromIdx) {
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (this.engine.canMerge(fromIdx, i)) {
        this._cellEls[i].classList.add('merge-target');
      }
    }
  }

  _clearTargetHighlights() {
    for (let i = 0; i < BOARD_SIZE; i++) {
      this._cellEls[i].classList.remove('merge-target');
    }
  }

  _handleDrop(fromIdx, toIdx, cx, cy) {
    const res = this.engine.moveOrMerge(fromIdx, toIdx);
    if (!res.ok) {
      sound.error();
      return;
    }
    this.selectedIdx = toIdx;
    if (res.action === 'merge') {
      const def = ITEMS[res.itemId];
      sound.merge(def.level);
      this._popIndices.add(toIdx);
      spawnSparkles(cx, cy, ['#FFE15B', '#52E06B', '#FF789C', '#59C8FF'], def.level >= 5 ? 14 : 9);
      if (res.clearedCobweb) {
        spawnFloatText(cx, cy - 12, `🕸️ 解封！${def.name}${res.isNew ? ' +1💎' : ''}`, '#79F79A');
      } else if (res.isNew) {
        spawnFloatText(cx, cy - 12, `✨ 新图鉴 ${def.name} +1💎`, '#FFE15B');
      }
      if (def.level >= 5 && def.isProduct) {
        spawnSparkles(cx, cy, ['#FFE15B', '#FF789C', '#B17CFF', '#59C8FF'], 18);
      }
      if (res.melted?.length) {
        res.melted.forEach((m) => this._popIndices.add(m.idx));
        showToast(`🧊 破冰惊喜！免费获得「${ITEMS[res.melted[0].itemId].name}」！`, 2400);
      }
      if (res.spawnedBubbleIdx !== -1) {
        sound.bubble();
        this._popIndices.add(res.spawnedBubbleIdx);
        showToast('🫧 触发合成惊喜气泡！可钻购或免费戳破领金币～', 2200);
      }
      if (res.leveledUp?.length) {
        const lastLv = res.leveledUp[res.leveledUp.length - 1];
        sound.chest();
        showToast(`🎉 升至 Lv.${lastLv.level}！获赠「${ITEMS[lastLv.chest].name}」+25⚡+5💎！`, 3200);
      }
    } else if (res.action === 'scissors' || res.action === 'rainbow' || res.action === 'hourglass') {
      sound.chest();
      this._popIndices.add(toIdx);
      spawnSparkles(cx, cy, ['#B17CFF', '#FFE15B', '#59C8FF'], 14);
      const msgs = { scissors: '✂️ 拆分成功并已重置冷却！', rainbow: '🌈 彩虹宝石升阶成功！', hourglass: '⏳ 倒计时已瞬间清零！' };
      showToast(msgs[res.action], 2200);
    } else {
      sound.tap();
    }
    this.render();
  }

  _handleTap(idx, cx, cy) {
    const p = this.engine.state.board[idx];
    if (!p) return;
    const def = ITEMS[p.itemId];
    const wasSelected = this.selectedIdx === idx;
    this.selectedIdx = idx;

    // 蛛网 / 冰块 / 气泡：选中看操作条即可
    if (p.cobweb) {
      sound.tap();
      showToast('🕸️ 蛛网封存中：拖一枚相同棋子合并即可解封！');
      this.renderInspector();
      this._syncSelectionHighlight();
      return;
    }
    if (p.ice) {
      sound.tap();
      showToast('🧊 冰块礼盒：在相邻格任意合成 1 次即可震碎破冰！');
      this.renderInspector();
      this._syncSelectionHighlight();
      return;
    }
    if (p.bubble) {
      sound.bubble();
      this.renderInspector();
      this._syncSelectionHighlight();
      return;
    }

    // 防误触保护：
    // - 激活母体 & 已开启宝箱 & 一次性海产网：单击立刻产出！
    // - 未满级货币(金/钻/体) & 未满级1级宝箱 & 存钱罐：第 1 次点击选中看「建议合 2 级」提示，第 2 次再点才开启/领取！
    const needsConfirmTap = (
      (def.isCurrency && getNextLevelItemId(p.itemId)) ||
      (def.isChest && p.unlockState === 'locked' && getNextLevelItemId(p.itemId)) ||
      (def.isChest && p.unlockMs === 0 && getNextLevelItemId(p.itemId) && p.tappedCount === 0) ||
      (def.isPickChest && getNextLevelItemId(p.itemId)) ||
      (def.isPiggy && !wasSelected)
    );

    if (needsConfirmTap && !wasSelected) {
      sound.tap();
      if (def.mergeTip) showToast(`💡 ${def.mergeTip}`, 2400);
      this.renderInspector();
      this._syncSelectionHighlight();
      return;
    }

    // 尝试触发点击产出 / 开箱 / 收集
    const res = this.engine.tapCell(idx);
    if (!res.ok) {
      if (res.reason === 'cooldown') {
        sound.tap();
        showToast(`⏳ 冷却中（剩余 ${fmtMs(res.remainingMs)}），可用沙漏或底部加速！`);
      } else if (res.reason === 'unlocking') {
        sound.tap();
        showToast(`🔓 宝箱解封中（剩余 ${fmtMs(res.remainingMs)}）！`);
      } else if (res.message) {
        sound.error();
        showToast(res.message);
      } else {
        sound.tap();
      }
      this.renderInspector();
      this._syncSelectionHighlight();
      return;
    }

    if (res.action === 'collect') {
      sound.coin();
      const icon = res.currencyType === 'coins' ? '🪙' : (res.currencyType === 'gems' ? '💎' : '⚡');
      const targetId = res.currencyType === 'coins' ? 'hud-ico-coin' : (res.currencyType === 'gems' ? 'hud-ico-gem' : 'hud-ico-energy');
      const spritePath = res.currencyType === 'coins' ? 'assets/icons/coin_1.png' : (res.currencyType === 'gems' ? 'assets/icons/gem_1.png' : 'assets/icons/energy_2.png');
      spawnFloatText(cx, cy - 10, `+${res.amount} ${icon}`, '#FFE15B');
      spawnFlyingIcons(cx, cy, targetId, resolveAssetUrl(spritePath), 3);
      spawnSparkles(cx, cy, ['#FFE15B', '#59C8FF', '#FF789C'], 8);
      this.selectedIdx = -1;
    } else if (res.action === 'pick_chest') {
      sound.chest();
      this.cb.onOpenPickChest();
    } else if (res.action === 'chest_unlock_start') {
      sound.chest();
      showToast(`🔓 开始解封「${def.name}」，倒计时结束即可狂点爆奖励！`);
    } else if (res.action === 'chest_drop') {
      sound.spawn();
      this._recordFly(idx, res.toIdx);
      spawnFloatText(cx, cy - 10, `+${ITEMS[res.itemId].name}`, '#7AF79A');
      if (res.exhausted) this.selectedIdx = -1;
    } else if (res.action === 'spawn') {
      sound.spawn();
      this._recordFly(idx, res.toIdx);
      if (res.mult > 1) spawnFloatText(cx, cy - 12, `⚡×${res.mult} 暴击产出！`, '#FFE15B');
      if (res.startedCooldown) showToast(`⏳ ${def.name} 本轮已产完，进入冷却（可换用第二台或用沙漏！）`, 2400);
      if (res.exhausted) this.selectedIdx = -1;
    }
    this.render();
  }

  _recordFly(fromIdx, toIdx) {
    const r1 = Math.floor(fromIdx / 7);
    const c1 = fromIdx % 7;
    const r2 = Math.floor(toIdx / 7);
    const c2 = toIdx % 7;
    const cellW = this._cellEls[0]?.offsetWidth || 48;
    this._flyOrigins.set(toIdx, { dx: (c1 - c2) * cellW, dy: (r1 - r2) * cellW });
  }

  _syncSelectionHighlight() {
    for (let i = 0; i < BOARD_SIZE; i++) {
      this._cellEls[i].classList.toggle('selected', i === this.selectedIdx);
      const isMate = this.selectedIdx >= 0 && i !== this.selectedIdx && this.engine.canMerge(this.selectedIdx, i);
      this._cellEls[i].classList.toggle('match-mate', isMate);
    }
  }

  renderGuide() {
    const s = this.engine.state;
    if (s.tutorialDismissed || s.tutorialStep >= 4) {
      this.guideEl.classList.add('hidden');
      return;
    }
    const coinIco = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />`;
    const steps = [
      `✨ 新手引导 1/4：拖动两杯「空白咖啡杯」合并升级！（奖+10${coinIco}+5⚡）`,
      '✨ 新手引导 2/4：点击带闪电标⚡的「Lv.5 胶囊咖啡机」产出食材！',
      '✨ 新手引导 3/4：合出上方顾客需要的美食，点击绿色「交付」赚金币！',
      '✨ 新手引导 4/4：点左下角「🏡 回地图」完成第一处三选一实景翻新！',
    ];
    this.guideEl.classList.remove('hidden');
    this.guideEl.innerHTML = `<span>${steps[s.tutorialStep]}</span><button class="guide-skip" id="btn-guide-skip">跳过</button>`;
    document.getElementById('btn-guide-skip')?.addEventListener('click', () => {
      sound.tap();
      this.engine.dismissTutorial();
      this.renderGuide();
    });
  }

  render() {
    this.renderGuide();
    this.renderOrders();
    this.renderRibbon();
    this.renderGrid();
    this.renderInspector();
    this.renderDock();
  }

  renderOrders() {
    const s = this.engine.state;
    const now = Date.now();
    // 玩家C体验优化：已就绪可交订单 & VIP/加急订单自动置顶排最左侧，绝不让玩家翻找！
    const enriched = s.orders.map((order, idx) => ({
      order,
      idx,
      check: this.engine.getOrderFulfillment(order),
    }));
    enriched.sort((a, b) => {
      if (a.check.ready !== b.check.ready) return a.check.ready ? -1 : 1;
      if (!!a.order.isAutoOrder !== !!b.order.isAutoOrder) return a.order.isAutoOrder ? -1 : 1;
      if (!!a.order.isRush !== !!b.order.isRush) return a.order.isRush ? -1 : 1;
      return a.idx - b.idx;
    });

    this.ordersEl.innerHTML = enriched.map(({ order, check }) => {
      const cust = CHARACTERS[order.customerId] || CHARACTERS.xiaotang;
      const reqsHtml = order.items.map((itemId, k) => {
        const def = ITEMS[itemId];
        const owned = check.matchedCells[k] !== -1;
        return `
          <div class="order-req-item ${owned ? 'owned' : ''}" data-chain="${def.chain}" data-item="${itemId}" title="点击查看合成链">
            <img src="${resolveAssetUrl(def.icon)}" alt="${def.name}" />
            ${owned ? '<div class="order-req-check">✓</div>' : ''}
            <span class="order-req-lv">Lv.${def.level}</span>
          </div>
        `;
      }).join('');

      const coinImg = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />`;
      const rushTag = order.isRush && order.expiresAt > now
        ? `<span style="font-size:9.5px;font-weight:900;color:#D62246;background:#FFE4EA;padding:1px 5px;border-radius:6px;">⏱${fmtMs(order.expiresAt - now)}</span>`
        : `<span style="font-size:10px;font-weight:800;color:#9A6744;">${order.isAutoOrder ? 'VIP' : `+${order.xp}XP`}</span>`;

      const bottomHtml = check.ready
        ? `<button class="gh-btn gh-btn-green order-serve-btn" data-serve="${order.id}">✓ 交付 +${coinImg}${order.coins}</button>`
        : `<div class="order-reward">${coinImg} ${order.coins}</div>${rushTag}`;

      return `
        <div class="order-card ${check.ready ? 'ready' : ''} ${order.isAutoOrder || order.isRush ? 'vip' : ''}">
          <div class="order-top">
            <div class="order-avatar" data-cust="${order.customerId}" title="${cust.name}"><img src="${resolveAssetUrl(cust.portrait)}" alt="${cust.name}" /></div>
            <div class="order-reqs">${reqsHtml}</div>
          </div>
          <div class="order-bottom">${bottomHtml}</div>
        </div>
      `;
    }).join('');

    this.ordersEl.querySelectorAll('.order-avatar').forEach((av) => {
      av.addEventListener('click', () => {
        const cid = av.dataset.cust;
        const ch = CHARACTERS[cid];
        const quips = CUSTOMER_QUIPS[cid] || ['好期待这道美食！'];
        sound.tap();
        showToast(`${ch?.name || '客人'}：“${quips[Math.floor(Math.random() * quips.length)]}”`, 2200);
      });
    });

    this.ordersEl.querySelectorAll('[data-serve]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this._touchActivity();
        const oid = btn.dataset.serve;
        const r = e.currentTarget.getBoundingClientRect();
        const res = this.engine.completeOrder(oid);
        if (!res.ok) return;
        sound.order();
        spawnSparkles(r.left + r.width / 2, r.top, ['#FFE15B', '#52E06B', '#FF789C'], 14);
        spawnFlyingIcons(r.left + r.width / 2, r.top, 'hud-ico-coin', resolveAssetUrl('assets/icons/coin_1.png'), 5);
        spawnFloatText(r.left + r.width / 2, r.top, `+🪙${res.coins}`, '#FFE15B');
        if (res.raveBonus) {
          sound.chest();
          showToast(`🔥 智能好评热潮爆发！精准雪中送炭赠「${ITEMS[res.raveBonus].name}」！`, 3200);
        } else if (res.leveledUp?.length) {
          const lv = res.leveledUp[res.leveledUp.length - 1];
          sound.chest();
          showToast(`🎉 升级 Lv.${lv.level}！赠送「${ITEMS[lv.chest].name}」+25⚡！`, 3000);
        }
        this.render();
      });
    });

    this.ordersEl.querySelectorAll('.order-req-item').forEach((el) => {
      el.addEventListener('click', () => {
        sound.tap();
        this.cb.onOpenChain(el.dataset.chain, el.dataset.item);
      });
    });
  }

  renderRibbon() {
    const s = this.engine.state;
    // 1. 待领队列
    if (s.rewardQueue.length > 0) {
      const nextDef = ITEMS[s.rewardQueue[0]];
      this.queueBtn.className = 'queue-pill';
      this.queueBtn.innerHTML = `<img src="${resolveAssetUrl(nextDef.icon)}" alt="" /><span>待领 ×${s.rewardQueue.length}</span>`;
    } else {
      this.queueBtn.className = 'queue-pill empty';
      this.queueBtn.innerHTML = '<span>🎁 队列空</span>';
    }

    // 2. 好评热潮连击条
    let dots = '';
    for (let i = 0; i < 4; i++) {
      dots += `<span class="rave-dot ${i < s.raveCount ? 'lit' : ''}">${i < s.raveCount ? '★' : ''}</span>`;
    }
    this.raveDotsEl.innerHTML = dots;

    // 3. 能量倍增开关
    this.multBtn.className = `mult-btn m${s.energyMult}`;
    this.multBtn.textContent = `⚡ ×${s.energyMult}`;
  }

  renderGrid() {
    const s = this.engine.state;
    const now = Date.now();

    // 统计订单所需物品，用于棋子右上角绿勾标记
    const neededSet = new Set();
    s.orders.forEach((o) => o.items.forEach((id) => neededSet.add(id)));

    // 统计可合并的未满级宝箱/存钱罐数量，动态显示「↑合Lv.2/3/4」！
    const chestCounts = {};
    s.board.forEach((p) => {
      if (p && !p.ice && !p.bubble && (ITEMS[p.itemId]?.isChest || ITEMS[p.itemId]?.isPiggy || ITEMS[p.itemId]?.isPickChest) && getNextLevelItemId(p.itemId)) {
        chestCounts[p.itemId] = (chestCounts[p.itemId] || 0) + 1;
      }
    });

    for (let i = 0; i < BOARD_SIZE; i++) {
      const cell = this._cellEls[i];
      const p = s.board[i];
      const r = Math.floor(i / 7);
      const c = i % 7;

      const cls = ['board-cell'];
      if ((r + c) % 2 === 1) cls.push('alt');
      if (i === this.selectedIdx) cls.push('selected');
      if (this.selectedIdx >= 0 && i !== this.selectedIdx && this.engine.canMerge(this.selectedIdx, i)) cls.push('match-mate');
      if (p?.cobweb) cls.push('is-cobweb');
      if (p?.ice) cls.push('is-ice');
      if (p && !p.cobweb && !p.ice && !p.bubble) {
        const d0 = ITEMS[p.itemId];
        if ((d0?.isChest || d0?.isPiggy || d0?.isPickChest) && d0.level === 3) cls.push('chest-tier-3');
        if ((d0?.isChest || d0?.isPiggy || d0?.isPickChest) && d0.level >= 4) cls.push('chest-tier-4');
      }
      if (this._hintPair && this._hintPair.includes(i)) cls.push('hint-pair');
      cell.className = cls.join(' ');

      if (!p) {
        cell.innerHTML = '';
        continue;
      }
      const def = ITEMS[p.itemId];
      const pop = this._popIndices.has(i);
      let overlays = '';

      if (p.cobweb) {
        overlays += '<div class="cobweb-overlay"></div>';
      } else if (p.ice) {
        overlays += '<div class="ice-overlay"></div><span class="badge-timer">❄ 破冰</span>';
      } else if (p.bubble) {
        overlays += `<div class="bubble-overlay"></div><span class="badge-timer" data-timer-idx="${i}">💎${p.bubble.gemCost}</span>`;
      } else {
        // 正常解锁态角标
        if (def.isGenerator) {
          const cooling = p.cooldownUntil > now;
          overlays += `<span class="badge-lv-pill">Lv.${def.level}</span>`;
          if (cooling) {
            overlays += `<div class="cooldown-dim"></div><span class="badge-timer" data-timer-idx="${i}">⏳${fmtMs(p.cooldownUntil - now)}</span>`;
          } else {
            const pct = Math.max(8, Math.min(100, Math.round((p.charges / Math.max(1, def.maxCharges)) * 100)));
            overlays += `<div class="gen-charge-bar"><div class="gen-charge-fill" style="width:${pct}%"></div></div>`;
            overlays += `<span class="badge-gen-bolt ${def.energyCost === 0 ? 'free-orange' : ''}">${def.energyCost === 0 ? '🍊' : '⚡'}</span>`;
          }
        } else if (def.isGeneratorPart) {
          overlays += `<span class="badge-part-tag">🔧Lv.${def.level}</span>`;
        } else if (def.isDepletingGen) {
          overlays += `<span class="badge-gen-bolt">⚡</span><span class="badge-lv-pill">剩${p.charges}</span>`;
        } else if (def.isChest) {
          overlays += `<span class="badge-lv-pill">Lv.${def.level}</span>`;
          if (p.unlockState === 'unlocking' && p.unlockUntil > now) {
            overlays += `<div class="cooldown-dim"></div><span class="badge-timer" data-timer-idx="${i}">🔓${fmtMs(p.unlockUntil - now)}</span>`;
          } else if (p.unlockState === 'open') {
            overlays += `<span class="badge-chest-open">点开×${p.charges}</span>`;
          } else if (chestCounts[p.itemId] >= 2) {
            overlays += `<span class="badge-chest-tip">↑合Lv.${def.level + 1}</span>`;
          }
        } else if (def.isPiggy) {
          overlays += `<span class="badge-lv-pill">Lv.${def.level}</span><span class="badge-chest-open">剩${p.charges}</span>`;
          if (chestCounts[p.itemId] >= 2) overlays += `<span class="badge-chest-tip">↑合Lv.${def.level + 1}</span>`;
        } else if (def.isPickChest) {
          overlays += `<span class="badge-lv-pill">Lv.${def.level}</span><span class="badge-chest-open">选Lv.${def.pickLevel}</span>`;
          if (chestCounts[p.itemId] >= 2) overlays += `<span class="badge-chest-tip">↑合Lv.${def.level + 1}</span>`;
        } else if (def.isProduct) {
          if (def.level >= (CHAINS[def.chain]?.maxLevel || 99)) {
            overlays += '<span class="badge-max-crown">MAX</span>';
          }
          if (neededSet.has(p.itemId)) {
            overlays += '<span class="badge-order-need">✓</span>';
          }
        }
      }

      const fly = this._flyOrigins.get(i);
      const wrapCls = fly ? 'piece-wrap fly-in' : (pop ? 'piece-wrap pop-in' : 'piece-wrap');
      const wrapStyle = fly ? `style="--fly-dx:${fly.dx}px;--fly-dy:${fly.dy}px;"` : '';
      cell.innerHTML = `
        <div class="${wrapCls}" ${wrapStyle}>
          <img class="piece-img" src="${resolveAssetUrl(def.icon)}" alt="${def.name}" draggable="false" />
          ${overlays}
        </div>
      `;
    }
    this._popIndices.clear();
    this._flyOrigins.clear();
  }

  // 每秒只刷新倒计时文字，零重建、零闪烁！
  tickTimers(now = Date.now()) {
    const s = this.engine.state;
    this.boardEl.querySelectorAll('[data-timer-idx]').forEach((el) => {
      const idx = Number(el.dataset.timerIdx);
      const p = s.board[idx];
      if (!p) return;
      if (p.bubble) {
        el.textContent = `💎${p.bubble.gemCost}·${Math.max(0, Math.ceil((p.bubble.expiresAt - now) / 1000))}s`;
      } else if (p.cooldownUntil > now) {
        el.textContent = `⏳${fmtMs(p.cooldownUntil - now)}`;
      } else if (p.unlockState === 'unlocking' && p.unlockUntil > now) {
        el.textContent = `🔓${fmtMs(p.unlockUntil - now)}`;
      }
    });

    // 4 秒无操作温和呼吸提示一对可合棋子
    if (!this._hintPair && !this._drag && now - this._lastInteractTs >= 4500) {
      const pair = this.engine.findMergeHintPair();
      if (pair) {
        this._hintPair = pair;
        pair.forEach((i) => this._cellEls[i]?.classList.add('hint-pair'));
      }
    }
  }

  renderInspector() {
    const s = this.engine.state;
    const p = this.selectedIdx >= 0 ? s.board[this.selectedIdx] : null;

    if (!p) {
      const emptyLeft = this.engine.getEmptyCellCount();
      const undoHtml = s.lastSold
        ? `<button class="insp-btn undo" id="btn-insp-undo">↩️ 撤回</button>`
        : '';
      const lowSpaceHtml = emptyLeft <= 4
        ? `<button class="insp-btn work" id="btn-insp-batch-work">✨ 一键收部件</button>`
        : '';
      const lowEnergyHtml = s.energy < s.energyMult
        ? `<button class="insp-btn gems" id="btn-insp-buy-energy">⚡ 补体力</button>`
        : '';
      this.inspectorEl.innerHTML = `
        <div class="insp-left">
          <div class="insp-title">${emptyLeft <= 4 ? `⚠️ 棋盘仅剩 ${emptyLeft} 空位！` : '🍳 7×9 海风后厨 · 拖拽同款合成升级'}</div>
          <div class="insp-desc">${emptyLeft <= 4 ? '可一键把未激活母体部件收进免费「母体工坊」，或合成/存袋腾格！' : '💡 宝箱共 4 级（8合1传说满箱！）；新图鉴每次首发现赠 +1💎！'}</div>
        </div>
        <div class="insp-actions">${undoHtml}${lowSpaceHtml}${lowEnergyHtml}</div>
      `;
      document.getElementById('btn-insp-undo')?.addEventListener('click', () => {
        sound.tap();
        const r = this.engine.undoLastSell();
        if (!r.ok && r.message) showToast(r.message);
        this.render();
      });
      document.getElementById('btn-insp-batch-work')?.addEventListener('click', () => {
        const r = this.engine.batchStoreWorkshop();
        if (r.ok) { sound.chest(); showToast(`🔧 已一键收纳 ${r.moved} 枚母体部件进工坊！`); this.render(); }
        else { sound.error(); showToast('棋盘上暂无可入工坊的母体部件（或工坊已满）'); }
      });
      document.getElementById('btn-insp-buy-energy')?.addEventListener('click', () => {
        sound.tap();
        this.cb.onOpenShop();
      });
      return;
    }

    const def = ITEMS[p.itemId];
    const now = Date.now();
    const chain = CHAINS[def.chain];
    const actions = [];

    if (p.bubble) {
      actions.push(`<button class="insp-btn gems" id="btn-insp-buy-bub">💎${p.bubble.gemCost} 购买</button>`);
      actions.push(`<button class="insp-btn bag" id="btn-insp-pop-bub">🫧 戳破领币</button>`);
    } else if (p.ice) {
      actions.push(`<button class="insp-btn gems" id="btn-insp-skip">💎6 立刻破冰</button>`);
    } else if (!p.cobweb) {
      actions.push(`<button class="insp-btn info" id="btn-insp-chain">ℹ️ 链条</button>`);
      if (def.isGenerator && p.cooldownUntil > now) {
        const cost = Math.max(1, Math.ceil((p.cooldownUntil - now) / 30000));
        actions.push(`<button class="insp-btn gems" id="btn-insp-skip">💎${cost} 跳过</button>`);
      } else if (def.isChest && p.unlockState === 'unlocking' && p.unlockUntil > now) {
        actions.push(`<button class="insp-btn gems" id="btn-insp-skip">💎${def.unlockSkipGems || 2} 秒开</button>`);
      } else if (def.workshopAllowed) {
        actions.push(`<button class="insp-btn work" id="btn-insp-work">🔧 存工坊</button>`);
      } else {
        actions.push(`<button class="insp-btn bag" id="btn-insp-bag">🎒 存袋</button>`);
      }
      if (!def.unsellable && !def.isChest && !def.isPickChest && !def.isPiggy && !def.isCurrency && def.sellValue > 0) {
        actions.push(`<button class="insp-btn sell" id="btn-insp-sell">卖+${def.sellValue}🪙</button>`);
      }
    } else {
      actions.push(`<button class="insp-btn info" id="btn-insp-chain">ℹ️ 链条</button>`);
    }

    const subText = p.cobweb
      ? '🕸️ 蛛网封存中：拖一枚相同棋子合并解封！'
      : (p.ice ? '🧊 冰块封存中：在旁边任意合成一次即可震碎！'
        : (p.bubble ? '🫧 限时合成气泡！可钻购复制或免费戳破变金币'
          : (def.mergeTip && getNextLevelItemId(p.itemId) ? `💡 ${def.mergeTip}` : def.desc)));

    const titleSuffix = def.isGenerator && !p.cobweb
      ? `（余 ${p.charges}/${def.maxCharges} 次）`
      : `· Lv.${def.level}/${chain?.maxLevel || 1}`;

    this.inspectorEl.innerHTML = `
      <div class="insp-left">
        <div class="insp-title">${def.name} ${titleSuffix}</div>
        <div class="insp-desc">${subText}</div>
      </div>
      <div class="insp-actions">${actions.join('')}</div>
    `;

    document.getElementById('btn-insp-chain')?.addEventListener('click', () => {
      sound.tap();
      this.cb.onOpenChain(def.chain, def.id);
    });
    document.getElementById('btn-insp-work')?.addEventListener('click', () => {
      const r = this.engine.storeToWorkshop(this.selectedIdx);
      if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
      sound.tap();
      showToast('🔧 已存入免费「母体工坊」！');
      this.selectedIdx = -1;
      this.render();
    });
    document.getElementById('btn-insp-bag')?.addEventListener('click', () => {
      const r = this.engine.storeToBag(this.selectedIdx);
      if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
      sound.tap();
      showToast('🎒 已存入储物袋！');
      this.selectedIdx = -1;
      this.render();
    });
    document.getElementById('btn-insp-sell')?.addEventListener('click', () => {
      const r = this.engine.sellCell(this.selectedIdx);
      if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
      sound.coin();
      showToast(`🪙 出售获得 +${r.price} 金币（误卖可点撤回）`);
      this.selectedIdx = -1;
      this.render();
    });
    document.getElementById('btn-insp-skip')?.addEventListener('click', () => {
      const r = this.engine.skipTimerWithGems(this.selectedIdx);
      if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
      sound.chest();
      showToast('⚡ 已使用钻石瞬间完成！');
      this.render();
    });
    document.getElementById('btn-insp-buy-bub')?.addEventListener('click', () => {
      const r = this.engine.buyBubble(this.selectedIdx);
      if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
      sound.chest();
      showToast(`🫧 成功解锁气泡「${ITEMS[r.itemId].name}」！`);
      this.render();
    });
    document.getElementById('btn-insp-pop-bub')?.addEventListener('click', () => {
      this.engine.popBubbleFree(this.selectedIdx);
      sound.coin();
      showToast('🫧 气泡已戳破，掉出 1 枚铜金币！');
      this.render();
    });
  }

  renderDock() {
    const s = this.engine.state;
    const nextTask = this.engine.getNextPriorityTask();
    const canRenovate = nextTask && s.coins >= nextTask.spot.cost;
    const dailyReady = this.engine.getDailyClaimableCount();
    const dotText = canRenovate ? '✨可修' : (dailyReady > 0 ? `📋${dailyReady}` : '');
    this.btnBackMap.innerHTML = `🏡 回地图${dotText ? `<span class="dock-dot">${dotText}</span>` : ''}`;
    this.btnWorkshop.textContent = `🔧 工坊 ${s.workshop.length}/${s.workshopSlots}`;
    this.btnBag.textContent = `🎒 储物 ${s.bag.length}/${s.bagSlots}`;
  }
}
