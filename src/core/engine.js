/**
 * 《海风浪漫餐厅 · 重制典藏版》核心游戏模拟引擎
 * 完整实现《浪漫餐厅 (Gossip Harbor)》10级母体、合箱计时、蛛网/冰块/气泡、x1/x2/x4倍增、
 * 存钱罐安全点、母体工坊、好评热潮连击、一级二级地图装修与剧情解锁闭环。
 */

import { ITEMS, CHAINS, getNextLevelItemId, getPrevLevelItemId, rollWeightedDrop } from '../data/items.js';
import { AREAS, getAreaById, getSpotById } from '../data/maps.js';
import { ORDER_CUSTOMERS, REDEEM_CODES, DAILY_SHOP_OFFERS, DAILY_TASKS_TEMPLATE, ALBUM_MILESTONES } from '../data/story.js';
import { loadSavedState, saveGameState } from './storage.js';

export const BOARD_COLS = 7;
export const BOARD_ROWS = 9;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS; // 63
export const MAX_ENERGY = 100;
export const ENERGY_REGEN_MS = 90000; // 1分30秒回1点体力

let uidSeq = 1;
function nextUid() {
  return `p_${Date.now().toString(36)}_${(uidSeq++).toString(36)}`;
}

export function createPiece(itemId, opts = {}) {
  const def = ITEMS[itemId];
  if (!def) throw new Error(`Unknown itemId: ${itemId}`);
  const isTimedChest = !!(def.isChest && def.unlockMs > 0);
  return {
    uid: nextUid(),
    itemId,
    cobweb: !!opts.cobweb,
    ice: !!opts.ice,
    bubble: opts.bubble || null, // { expiresAt, gemCost }
    charges: def.isGenerator ? def.maxCharges : (def.isChest || def.isPiggy || def.isDepletingGen ? (def.taps || 0) : 0),
    cooldownUntil: 0,
    lastAutoSpawn: Date.now(),
    unlockState: isTimedChest ? (opts.unlockState || 'locked') : 'open',
    unlockUntil: 0,
    tappedCount: 0,
  };
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createInitialState() {
  const board = new Array(BOARD_SIZE).fill(null);
  const put = (r, c, itemId, opts = {}) => {
    board[r * BOARD_COLS + c] = createPiece(itemId, opts);
  };

  // === 浪漫餐厅经典开局 7x9 布局：中间亮区畅快合成 + 外圈蛛网/冰块解谜藏满母体部件与宝箱！ ===
  // 顶部与外围蛛网区（清晰引导玩家合成解封，立即体验收集 10 级母体部件与合并 2 级宝箱！）
  put(0, 0, 'gen_coffee_3',  { cobweb: true });
  put(0, 1, 'gen_coffee_2',  { cobweb: true });
  put(0, 2, 'coffee_3',      { cobweb: true });
  put(0, 3, 'chest_red_1',   { cobweb: true });
  put(0, 4, 'bread_3',       { cobweb: true });
  put(0, 5, 'gen_bakery_2',  { cobweb: true });
  put(0, 6, 'gen_bakery_3',  { cobweb: true });

  put(1, 0, 'gen_shell_2',   { cobweb: true });
  put(1, 1, 'coin_2',        { cobweb: true });
  put(1, 2, 'coffee_2',      { cobweb: true });
  put(1, 4, 'bread_2',       { cobweb: true });
  put(1, 5, 'energy_2',      { cobweb: true });
  put(1, 6, 'gen_orange_2',  { cobweb: true });

  put(2, 0, 'gen_shell_1',   { cobweb: true });
  put(2, 1, 'coffee_1',      { cobweb: true });
  put(2, 5, 'bread_1',       { cobweb: true });
  put(2, 6, 'gen_float_1',   { cobweb: true });

  // 冰块惊喜格（旁边任意合成即可震碎冰块白拿高阶美食！）
  put(2, 3, 'coffee_4',      { ice: true });
  put(6, 3, 'bread_4',       { ice: true });

  // 中央自由活动区：开局配备 2 台 Lv.5 母体 + 成对起手棋子 + 仅 1 只 Lv.1 体力盒（宝箱不再开局泛滥白送！）
  put(3, 2, 'gen_coffee_5');
  put(3, 4, 'gen_bakery_5');
  put(4, 2, 'coffee_1');
  put(4, 3, 'coffee_1');
  put(4, 4, 'bread_1');
  put(4, 5, 'bread_1');
  put(5, 3, 'chest_energy_1');
  put(5, 2, 'coin_1');
  put(5, 4, 'energy_1');

  // 底部外围蛛网：藏着母体部件、小猪罐、钻石与橘子籽
  put(7, 0, 'gen_orange_1',  { cobweb: true });
  put(7, 1, 'gem_1',         { cobweb: true });
  put(7, 5, 'coin_1',        { cobweb: true });
  put(7, 6, 'gen_seafood_1', { cobweb: true });

  put(8, 0, 'piggy_1',       { cobweb: true });
  put(8, 1, 'gen_coffee_1',  { cobweb: true });
  put(8, 2, 'energy_1',      { cobweb: true });
  put(8, 3, 'chest_green_1', { cobweb: true });
  put(8, 4, 'energy_1',      { cobweb: true });
  put(8, 5, 'gen_bakery_1',  { cobweb: true });
  put(8, 6, 'gen_orange_3',  { cobweb: true });

  const discovered = {};
  board.forEach((p) => { if (p) discovered[p.itemId] = true; });

  const state = {
    version: 1,
    level: 1,
    xp: 0,
    coins: 45,
    gems: 60,
    energy: 100,
    lastEnergyTs: Date.now(),
    energyMult: 1, // 1 | 2 | 4
    board,
    workshop: [],       // 母体工坊（专存 Lv.1-4 部件 & Lv.1-5 橘苗）
    workshopSlots: 8,
    bag: [],            // 通用储物袋（初始 8 格，方便囤积 4 级宝箱！）
    bagSlots: 8,
    rewardQueue: ['coin_2', 'gen_coffee_1'],
    orders: [],
    raveCount: 0,       // 好评热潮连击 0..4
    ordersCompleted: 0,
    mergesTotal: 0,
    discovered,
    // 地图与装修进度
    viewMode: 'area',   // 'world' | 'area' | 'board'
    currentAreaId: 'area_1',
    areaStyle: { area_1: 'blue', area_2: 'blue', area_3: 'blue', area_4: 'blue', area_5: 'blue' },
    renovated: {},      // { spotId: 'blue'|'rose'|'gold' }
    seenStories: {},
    // 每日商店 & 兑换码
    shopDate: getTodayKey(),
    shopBought: {},
    redeemedCodes: {},
    lastSold: null,     // { itemId, price, cellIdx } 支持 1 键撤回误卖！
    muted: false,
    pendingPick: null,  // { cellIdx, level, options: [...] }
    petAffection: { naigai: 1, buding: 1 },
    petPatrolUntil: 0,
    petPatrolPet: null,
    dailyDate: getTodayKey(),
    dailyStats: { merges: 0, orders: 0, energy: 0, renovates: 0 },
    dailyClaimed: {},
    dailyGrandClaimed: false,
    albumMilestonesClaimed: {},
    tutorialStep: 0,    // 0:首次合并 -> 1:母体产棋 -> 2:交付首单 -> 3:完成首处三选一翻新 -> 4+:已完成
    tutorialDismissed: false,
  };

  return state;
}

export class GameEngine {
  constructor(initialState = null) {
    this.state = initialState || loadSavedState() || createInitialState();
    this.listeners = new Set();
    this._ensureIntegrity();
    if (!this.state.orders || this.state.orders.length === 0) {
      this._refillOrders();
    }
  }

  _ensureIntegrity() {
    const s = this.state;
    if (!Array.isArray(s.board) || s.board.length !== BOARD_SIZE) {
      this.state = createInitialState();
      return;
    }
    if (!s.workshop) s.workshop = [];
    if (!s.workshopSlots) s.workshopSlots = 8;
    if (!s.bag) s.bag = [];
    if (!s.bagSlots || s.bagSlots < 8) s.bagSlots = 8;
    if (!s.rewardQueue) s.rewardQueue = [];
    if (!s.renovated) s.renovated = {};
    if (!s.areaStyle) s.areaStyle = { area_1: 'blue', area_2: 'blue', area_3: 'blue', area_4: 'blue', area_5: 'blue' };
    if (!s.discovered) s.discovered = {};
    if (!s.seenStories) s.seenStories = {};
    if (!s.redeemedCodes) s.redeemedCodes = {};
    if (!s.petAffection) s.petAffection = { naigai: 1, buding: 1 };
    if (typeof s.petPatrolUntil !== 'number') s.petPatrolUntil = 0;
    if (!s.albumMilestonesClaimed) s.albumMilestonesClaimed = {};
    if (typeof s.tutorialStep !== 'number') s.tutorialStep = 0;
    if (![1, 2, 4].includes(s.energyMult)) s.energyMult = 1;
    const today = getTodayKey();
    if (s.shopDate !== today) {
      s.shopDate = today;
      s.shopBought = {};
    }
    if (s.dailyDate !== today || !s.dailyStats) {
      s.dailyDate = today;
      s.dailyStats = { merges: 0, orders: 0, energy: 0, renovates: 0 };
      s.dailyClaimed = {};
      s.dailyGrandClaimed = false;
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = { type: 'update' }) {
    saveGameState(this.state);
    this.listeners.forEach((fn) => fn(event, this.state));
  }

  xpNeededForNextLevel(lv = this.state.level) {
    return 35 + (lv - 1) * 28 + Math.floor((lv - 1) * (lv - 1) * 3);
  }

  addXp(amount) {
    if (!amount || amount <= 0) return [];
    const s = this.state;
    s.xp += amount;
    const leveledUp = [];
    const partCycle = ['gen_coffee_2', 'gen_bakery_2', 'gen_shell_2', 'gen_float_2', 'gen_orange_2', 'gen_seafood_2'];
    while (s.xp >= this.xpNeededForNextLevel(s.level)) {
      s.xp -= this.xpNeededForNextLevel(s.level);
      s.level += 1;
      // 克制耐玩的宝箱节奏：
      // - 每 5 级赠 1 只 Lv.1 母体任选盒
      // - 偶数级交替赠 1 只 Lv.1 绿箱 / 红箱（8 只合出 4 级传说宝箱需要真实长期积累！）
      // - 奇数级赠 1 枚 Lv.2 核心母体部件 + 体力钻石，保持成长曲线平滑不泛滥
      let rewardItem;
      if (s.level % 5 === 0) {
        rewardItem = 'chest_pick_1';
      } else if (s.level % 2 === 0) {
        rewardItem = (s.level / 2) % 2 === 1 ? 'chest_green_1' : 'chest_red_1';
      } else {
        rewardItem = partCycle[s.level % partCycle.length];
      }
      s.rewardQueue.push(rewardItem);
      s.energy += 25;
      s.gems += s.level % 5 === 0 ? 10 : 5;
      leveledUp.push({ level: s.level, chest: rewardItem });
    }
    return leveledUp;
  }

  discover(itemId, grantGem = true) {
    if (!this.state.discovered[itemId]) {
      this.state.discovered[itemId] = true;
      if (grantGem && ITEMS[itemId]) {
        this.state.gems += 1;
      }
      return true;
    }
    return false;
  }

  advanceTutorial(expectedStep) {
    const s = this.state;
    if (s.tutorialDismissed || s.tutorialStep !== expectedStep) return false;
    s.tutorialStep += 1;
    s.coins += 10;
    s.energy += 5;
    return true;
  }

  dismissTutorial() {
    this.state.tutorialDismissed = true;
    this.emit({ type: 'tutorial_dismissed' });
  }

  batchStoreWorkshop() {
    const s = this.state;
    let moved = 0;
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (s.workshop.length >= s.workshopSlots) break;
      const p = s.board[i];
      if (!p || p.cobweb || p.ice || p.bubble) continue;
      if (ITEMS[p.itemId]?.workshopAllowed) {
        s.workshop.push(p);
        s.board[i] = null;
        moved++;
      }
    }
    if (moved > 0) this.emit({ type: 'workshop_batch', moved });
    return { ok: moved > 0, moved };
  }

  getEmptyCellCount() {
    let n = 0;
    for (let i = 0; i < BOARD_SIZE; i++) if (!this.state.board[i]) n++;
    return n;
  }

  getTotalRenovatedCount() {
    return Object.keys(this.state.renovated).length;
  }

  isAreaUnlocked(areaId) {
    const area = getAreaById(areaId);
    return this.getTotalRenovatedCount() >= area.unlockMinRenovated;
  }

  getAreaProgress(areaId) {
    const area = getAreaById(areaId);
    const done = area.spots.filter((sp) => !!this.state.renovated[sp.id]).length;
    return { done, total: area.spots.length };
  }

  // ===== 定时刷新（体力自然恢复 + 冷却结束 + 宝箱解封 + 气泡爆破 + 橘子树零体自动生长）=====
  tick(now = Date.now()) {
    const s = this.state;
    let changed = false;

    // 1. 体力恢复
    if (s.energy < MAX_ENERGY) {
      const elapsed = now - (s.lastEnergyTs || now);
      if (elapsed >= ENERGY_REGEN_MS) {
        const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
        s.energy = Math.min(MAX_ENERGY, s.energy + gained);
        s.lastEnergyTs = s.energy >= MAX_ENERGY ? now : (s.lastEnergyTs + gained * ENERGY_REGEN_MS);
        changed = true;
      }
    } else {
      s.lastEnergyTs = now;
    }

    // 2. 棋盘逐格计时检查
    for (let i = 0; i < BOARD_SIZE; i++) {
      const p = s.board[i];
      if (!p) continue;
      const def = ITEMS[p.itemId];
      if (!def) continue;

      // 母体冷却完成 -> 自动回满次数
      if (def.isGenerator && p.cooldownUntil > 0 && now >= p.cooldownUntil) {
        p.cooldownUntil = 0;
        p.charges = def.maxCharges;
        changed = true;
      }

      // 定时宝箱解封完成
      if (def.isChest && p.unlockState === 'unlocking' && p.unlockUntil > 0 && now >= p.unlockUntil) {
        p.unlockState = 'open';
        p.unlockUntil = 0;
        changed = true;
      }

      // 清理过期限时加急订单
      const beforeOrd = s.orders.length;
      s.orders = s.orders.filter((o) => !o.expiresAt || now < o.expiresAt);
      if (s.orders.length !== beforeOrd) {
        this._refillOrders();
        changed = true;
      }

      // 合成惊喜气泡到期 -> 自动爆破为 1 枚铜金币！
      if (p.bubble && now >= p.bubble.expiresAt) {
        s.board[i] = createPiece('coin_1');
        this.discover('coin_1');
        changed = true;
      }

      // 阳光橘子树 Lv.6-10 零体力自动向周围空位掉落蜜橘！
      if (def.autoSpawn && !p.cobweb && !p.ice && !p.bubble) {
        if (now - (p.lastAutoSpawn || 0) >= def.autoSpawnMs) {
          const adj = this._findAdjacentEmpty(i);
          if (adj !== -1) {
            const dropId = def.level >= 9 && Math.random() < 0.3 ? 'orange_2' : 'orange_1';
            s.board[adj] = createPiece(dropId);
            this.discover(dropId);
            p.lastAutoSpawn = now;
            changed = true;
          } else {
            p.lastAutoSpawn = now;
          }
        }
      }
    }

    if (changed) {
      this._checkAutoOrders();
      this.emit({ type: 'tick' });
    }
    return changed;
  }

  getEnergyRegenRemainingMs(now = Date.now()) {
    if (this.state.energy >= MAX_ENERGY) return 0;
    const elapsed = now - (this.state.lastEnergyTs || now);
    return Math.max(0, ENERGY_REGEN_MS - (elapsed % ENERGY_REGEN_MS));
  }

  _findAdjacentEmpty(idx) {
    const r = Math.floor(idx / BOARD_COLS);
    const c = idx % BOARD_COLS;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < BOARD_ROWS && nc >= 0 && nc < BOARD_COLS) {
        const ni = nr * BOARD_COLS + nc;
        if (!this.state.board[ni]) return ni;
      }
    }
    return -1;
  }

  _findNearestEmpty(originIdx) {
    const or = Math.floor(originIdx / BOARD_COLS);
    const oc = originIdx % BOARD_COLS;
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (this.state.board[i]) continue;
      const r = Math.floor(i / BOARD_COLS);
      const c = i % BOARD_COLS;
      const d = (r - or) * (r - or) + (c - oc) * (c - oc);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  _meltAdjacentIce(idx) {
    const r = Math.floor(idx / BOARD_COLS);
    const c = idx % BOARD_COLS;
    const melted = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < BOARD_ROWS && nc >= 0 && nc < BOARD_COLS) {
        const ni = nr * BOARD_COLS + nc;
        const neighbor = this.state.board[ni];
        if (neighbor && neighbor.ice) {
          neighbor.ice = false;
          this.discover(neighbor.itemId);
          melted.push({ idx: ni, itemId: neighbor.itemId });
        }
      }
    }
    return melted;
  }

  // ===== 能量倍增开关（x1 / x2 / x4）=====
  cycleEnergyMultiplier() {
    const order = [1, 2, 4];
    const next = order[(order.indexOf(this.state.energyMult) + 1) % order.length];
    this.state.energyMult = next;
    this.emit({ type: 'mult', energyMult: next });
    return next;
  }

  setEnergyMultiplier(m) {
    if (![1, 2, 4].includes(m)) return;
    this.state.energyMult = m;
    this.emit({ type: 'mult', energyMult: m });
  }

  // ===== 拖拽 / 合并 / 工具作用 / 交换位置 =====
  canMerge(fromIdx, toIdx) {
    if (fromIdx === toIdx) return false;
    const a = this.state.board[fromIdx];
    const b = this.state.board[toIdx];
    if (!a || !b) return false;
    if (a.cobweb || a.ice || a.bubble) return false;
    if (b.ice || b.bubble) return false;

    const defA = ITEMS[a.itemId];
    const defB = ITEMS[b.itemId];
    if (!defA || !defB) return false;

    // 1. 工具拖拽判定
    if (defA.isTool === 'scissors') {
      return !b.cobweb && !!getPrevLevelItemId(b.itemId) && this._findNearestEmpty(toIdx) !== -1;
    }
    if (defA.isTool === 'rainbow') {
      return !b.cobweb && (defB.isProduct || defB.isGenerator || defB.isGeneratorPart) && !!getNextLevelItemId(b.itemId);
    }
    if (defA.isTool === 'hourglass') {
      return !b.cobweb && ((defB.isGenerator && b.cooldownUntil > Date.now()) || (defB.isChest && b.unlockState === 'unlocking'));
    }

    // 2. 同物合并（支持解封蛛网格！）
    if (a.itemId !== b.itemId) return false;
    if (!getNextLevelItemId(a.itemId)) return false;

    // 定时宝箱一旦进入倒计时或已开启并点过次数后不可再合并（存钱罐允许安全点后再合！）
    if (defA.isChest && (a.unlockState === 'unlocking' || a.tappedCount > 0 || b.unlockState === 'unlocking' || b.tappedCount > 0)) {
      return false;
    }
    return true;
  }

  moveOrMerge(fromIdx, toIdx) {
    const s = this.state;
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= BOARD_SIZE || toIdx >= BOARD_SIZE) {
      return { ok: false, reason: 'invalid' };
    }
    const a = s.board[fromIdx];
    if (!a || a.cobweb || a.ice || a.bubble) {
      return { ok: false, reason: 'locked' };
    }
    const b = s.board[toIdx];

    // 1. 移到空格
    if (!b) {
      s.board[toIdx] = a;
      s.board[fromIdx] = null;
      this.emit({ type: 'move', fromIdx, toIdx });
      return { ok: true, action: 'move' };
    }

    // 2. 尝试特殊工具
    const defA = ITEMS[a.itemId];
    const defB = ITEMS[b.itemId];
    if (defA.isTool && !b.cobweb && !b.ice && !b.bubble) {
      if (defA.isTool === 'scissors') {
        const prevId = getPrevLevelItemId(b.itemId);
        const empty = this._findNearestEmpty(toIdx);
        if (!prevId || empty === -1) return { ok: false, reason: 'cannot_split' };
        s.board[fromIdx] = null;
        s.board[toIdx] = createPiece(prevId);
        s.board[empty] = createPiece(prevId);
        this.discover(prevId);
        this.emit({ type: 'tool', tool: 'scissors', toIdx, extraIdx: empty, itemId: prevId });
        return { ok: true, action: 'scissors', itemId: prevId };
      }
      if (defA.isTool === 'rainbow') {
        const nextId = getNextLevelItemId(b.itemId);
        if (!nextId || (!defB.isProduct && !defB.isGenerator && !defB.isGeneratorPart)) {
          return { ok: false, reason: 'cannot_upgrade' };
        }
        s.board[fromIdx] = null;
        s.board[toIdx] = createPiece(nextId);
        const isNew = this.discover(nextId);
        this._checkAutoOrders();
        this.emit({ type: 'tool', tool: 'rainbow', toIdx, itemId: nextId, isNew });
        return { ok: true, action: 'rainbow', itemId: nextId };
      }
      if (defA.isTool === 'hourglass') {
        if (defB.isGenerator && b.cooldownUntil > Date.now()) {
          s.board[fromIdx] = null;
          b.cooldownUntil = 0;
          b.charges = defB.maxCharges;
          this.emit({ type: 'tool', tool: 'hourglass', toIdx });
          return { ok: true, action: 'hourglass' };
        }
        if (defB.isChest && b.unlockState === 'unlocking') {
          s.board[fromIdx] = null;
          b.unlockUntil = 0;
          b.unlockState = 'open';
          this.emit({ type: 'tool', tool: 'hourglass', toIdx });
          return { ok: true, action: 'hourglass' };
        }
        return { ok: false, reason: 'no_timer' };
      }
    }

    // 3. 同物合并
    if (this.canMerge(fromIdx, toIdx)) {
      const nextId = getNextLevelItemId(a.itemId);
      const clearedCobweb = !!b.cobweb;
      s.board[fromIdx] = null;
      s.board[toIdx] = createPiece(nextId);
      s.mergesTotal += 1;
      s.dailyStats.merges = (s.dailyStats.merges || 0) + 1;
      s.lastSold = null;
      const isNew = this.discover(nextId);
      const nextDef = ITEMS[nextId];

      // 合并给 XP（高等级合并给更多经验）
      const xpGain = Math.min(18, Math.max(1, nextDef.level - 1));
      const leveledUp = this.addXp(xpGain);

      // 震碎相邻冰块！
      const melted = this._meltAdjacentIce(toIdx);

      // 浪漫餐厅经典：Lv.4+ 食物合并有概率弹出限时惊喜气泡！
      let spawnedBubbleIdx = -1;
      if (nextDef.isProduct && nextDef.level >= 4 && nextDef.bubbleGemCost > 0 && Math.random() < 0.24) {
        const empty = this._findNearestEmpty(toIdx);
        if (empty !== -1) {
          s.board[empty] = createPiece(nextId, {
            bubble: { expiresAt: Date.now() + 60000, gemCost: nextDef.bubbleGemCost },
          });
          spawnedBubbleIdx = empty;
        }
      }

      this._checkAutoOrders();
      this.advanceTutorial(0);
      this.emit({
        type: 'merge',
        fromIdx,
        toIdx,
        itemId: nextId,
        level: nextDef.level,
        isNew,
        clearedCobweb,
        melted,
        spawnedBubbleIdx,
        leveledUp,
      });
      return { ok: true, action: 'merge', itemId: nextId, isNew, clearedCobweb, melted, spawnedBubbleIdx, leveledUp };
    }

    // 4. 目标可移动则互换位置（顺滑整理棋盘！）
    if (!b.cobweb && !b.ice && !b.bubble) {
      s.board[fromIdx] = b;
      s.board[toIdx] = a;
      this.emit({ type: 'swap', fromIdx, toIdx });
      return { ok: true, action: 'swap' };
    }

    return { ok: false, reason: 'blocked' };
  }

  // ===== 点击棋子（母体产棋 / 宝箱解封开箱 / 存钱罐 / 货币领取 / 气泡操作）=====
  tapCell(idx, now = Date.now()) {
    const s = this.state;
    const p = s.board[idx];
    if (!p) return { ok: false, reason: 'empty' };
    if (p.cobweb) return { ok: false, reason: 'cobweb', message: '蛛网封存中！拖一枚相同棋子合并即可解封！' };
    if (p.ice) return { ok: false, reason: 'ice', message: '冰块礼盒！在相邻格任意合成一次即可震碎冰块！' };
    if (p.bubble) return { ok: false, reason: 'bubble' };

    const def = ITEMS[p.itemId];
    if (!def) return { ok: false, reason: 'unknown' };

    // A. 可收集货币（金币 / 钻石 / 体力）
    if (def.isCurrency) {
      s.board[idx] = null;
      if (def.currencyType === 'coins') s.coins += def.currencyAmount;
      if (def.currencyType === 'gems') s.gems += def.currencyAmount;
      if (def.currencyType === 'energy') s.energy += def.currencyAmount;
      this.emit({ type: 'collect', idx, currencyType: def.currencyType, amount: def.currencyAmount });
      return { ok: true, action: 'collect', currencyType: def.currencyType, amount: def.currencyAmount };
    }

    // B. 自选母体箱（3 选 1）
    if (def.isPickChest) {
      const pool = ['gen_coffee', 'gen_bakery', 'gen_shell', 'gen_float', 'gen_orange', 'gen_seafood'];
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      const options = shuffled.slice(0, 3).map((ch) => `${ch}_${def.pickLevel}`);
      s.pendingPick = { cellIdx: idx, chestId: p.itemId, options };
      this.emit({ type: 'pick_chest', pendingPick: s.pendingPick });
      return { ok: true, action: 'pick_chest', pendingPick: s.pendingPick };
    }

    // C. 定时宝箱 & 体力宝箱 & 存钱罐
    if (def.isChest || def.isPiggy) {
      // 定时宝箱未解锁 -> 启动倒计时（同一时间只解锁一只）
      if (def.isChest && p.unlockState === 'locked') {
        const anotherUnlocking = s.board.some((x, i) => i !== idx && x && x.unlockState === 'unlocking');
        if (anotherUnlocking) {
          return { ok: false, reason: 'another_unlocking', message: '已有另一只宝箱正在解封中，请先等它解锁或用沙漏/钻石加速！' };
        }
        p.unlockState = 'unlocking';
        p.unlockUntil = now + def.unlockMs;
        this.emit({ type: 'chest_unlock_start', idx, unlockUntil: p.unlockUntil });
        return { ok: true, action: 'chest_unlock_start', unlockUntil: p.unlockUntil };
      }
      if (def.isChest && p.unlockState === 'unlocking') {
        if (now >= p.unlockUntil) {
          p.unlockState = 'open';
          p.unlockUntil = 0;
        } else {
          return { ok: false, reason: 'unlocking', remainingMs: p.unlockUntil - now };
        }
      }
      // 宝箱/存钱罐喷出奖励！
      const empty = this._findNearestEmpty(idx);
      if (empty === -1) return { ok: false, reason: 'board_full', message: '棋盘满啦！先合成或移入储物袋腾出空位～' };
      const dropId = rollWeightedDrop(def.drops);
      s.board[empty] = createPiece(dropId);
      this.discover(dropId);
      p.charges -= 1;
      p.tappedCount = (p.tappedCount || 0) + 1;
      let exhausted = false;
      if (p.charges <= 0) {
        s.board[idx] = null;
        exhausted = true;
      }
      this._checkAutoOrders();
      this.emit({ type: 'chest_drop', fromIdx: idx, toIdx: empty, itemId: dropId, exhausted, remaining: Math.max(0, p.charges) });
      return { ok: true, action: 'chest_drop', toIdx: empty, itemId: dropId, exhausted, remaining: Math.max(0, p.charges) };
    }

    // D. 一次性海产网兜
    if (def.isDepletingGen) {
      if (s.energy < 1) return { ok: false, reason: 'no_energy', message: '体力不足！双击蓝色体力瓶或去商城领免费体力箱～' };
      const empty = this._findNearestEmpty(idx);
      if (empty === -1) return { ok: false, reason: 'board_full', message: '棋盘满啦！先合成或清理空格～' };
      s.energy -= 1;
      const dropId = rollWeightedDrop(def.drops);
      s.board[empty] = createPiece(dropId);
      this.discover(dropId);
      p.charges -= 1;
      const exhausted = p.charges <= 0;
      if (exhausted) s.board[idx] = null;
      this._checkAutoOrders();
      this.emit({ type: 'spawn', fromIdx: idx, toIdx: empty, itemId: dropId, exhausted });
      return { ok: true, action: 'spawn', toIdx: empty, itemId: dropId, exhausted };
    }

    // E. 10 级核心母体产棋（支持 x1 / x2 / x4 能量倍增！）
    if (def.isGenerator) {
      if (p.cooldownUntil > now) {
        return { ok: false, reason: 'cooldown', remainingMs: p.cooldownUntil - now };
      }
      if (p.cooldownUntil > 0 && now >= p.cooldownUntil) {
        p.cooldownUntil = 0;
        p.charges = def.maxCharges;
      }
      const mult = def.energyCost === 0 ? 1 : s.energyMult;
      const cost = def.energyCost * mult;
      if (s.energy < cost) {
        return { ok: false, reason: 'no_energy', message: `需要 ${cost}⚡ 体力（可切回 ×1 模式或使用体力瓶）！` };
      }
      const empty = this._findNearestEmpty(idx);
      if (empty === -1) {
        return { ok: false, reason: 'board_full', message: '棋盘已满！请先合并棋子或把母体部件存入「母体工坊」！' };
      }

      if (cost > 0) {
        if (s.energy >= MAX_ENERGY && s.energy - cost < MAX_ENERGY) s.lastEnergyTs = now;
        s.energy -= cost;
        s.dailyStats.energy = (s.dailyStats.energy || 0) + cost;
      }

      let dropId = rollWeightedDrop(def.drops);
      // 能量倍增升级：x2 产出等级 +1，x4 产出等级 +2（仅对普通产线食物生效，不越级破坏网兜）
      if (mult > 1 && ITEMS[dropId]?.isProduct) {
        const steps = mult === 4 ? 2 : 1;
        for (let k = 0; k < steps; k++) {
          const up = getNextLevelItemId(dropId);
          if (up && ITEMS[up].level <= 5) dropId = up;
        }
      }

      s.board[empty] = createPiece(dropId);
      const isNew = this.discover(dropId);
      p.charges -= 1;
      let startedCooldown = false;
      if (p.charges <= 0) {
        p.cooldownUntil = now + def.cooldownMs;
        startedCooldown = true;
      }
      this._checkAutoOrders();
      this.advanceTutorial(1);
      this.emit({ type: 'spawn', fromIdx: idx, toIdx: empty, itemId: dropId, isNew, startedCooldown, mult });
      return { ok: true, action: 'spawn', toIdx: empty, itemId: dropId, isNew, startedCooldown, mult };
    }

    return { ok: false, reason: 'inert' };
  }

  // ===== 自选母体箱确认选择 =====
  choosePickChestOption(chosenItemId) {
    const s = this.state;
    const pick = s.pendingPick;
    if (!pick || !pick.options.includes(chosenItemId)) return { ok: false };
    const cell = s.board[pick.cellIdx];
    if (!cell) {
      s.pendingPick = null;
      return { ok: false };
    }
    s.board[pick.cellIdx] = createPiece(chosenItemId);
    this.discover(chosenItemId);
    s.pendingPick = null;
    this.emit({ type: 'pick_resolved', idx: pick.cellIdx, itemId: chosenItemId });
    return { ok: true, itemId: chosenItemId };
  }

  cancelPickChest() {
    this.state.pendingPick = null;
    this.emit({ type: 'pick_cancelled' });
  }

  // ===== 气泡购买 / 免费戳破 =====
  buyBubble(idx) {
    const s = this.state;
    const p = s.board[idx];
    if (!p || !p.bubble) return { ok: false };
    const cost = p.bubble.gemCost;
    if (s.gems < cost) return { ok: false, reason: 'no_gems', message: `需要 ${cost}💎 解锁气泡！` };
    s.gems -= cost;
    p.bubble = null;
    this.discover(p.itemId);
    this._checkAutoOrders();
    this.emit({ type: 'bubble_buy', idx, itemId: p.itemId, cost });
    return { ok: true, itemId: p.itemId };
  }

  popBubbleFree(idx) {
    const s = this.state;
    const p = s.board[idx];
    if (!p || !p.bubble) return { ok: false };
    s.board[idx] = createPiece('coin_1');
    this.discover('coin_1');
    this.emit({ type: 'bubble_pop', idx });
    return { ok: true };
  }

  // ===== 钻石跳过冷却 / 宝箱解封 / 震碎冰块 =====
  skipTimerWithGems(idx, now = Date.now()) {
    const s = this.state;
    const p = s.board[idx];
    if (!p) return { ok: false };
    const def = ITEMS[p.itemId];
    if (p.ice) {
      const cost = 6;
      if (s.gems < cost) return { ok: false, reason: 'no_gems', message: `需要 ${cost}💎 立即融化冰块！` };
      s.gems -= cost;
      p.ice = false;
      this.discover(p.itemId);
      this.emit({ type: 'ice_melt', idx });
      return { ok: true, cost };
    }
    if (def.isGenerator && p.cooldownUntil > now) {
      const sec = Math.ceil((p.cooldownUntil - now) / 1000);
      const cost = Math.max(1, Math.ceil(sec / 30));
      if (s.gems < cost) return { ok: false, reason: 'no_gems', message: `需要 ${cost}💎 立刻完成冷却！` };
      s.gems -= cost;
      p.cooldownUntil = 0;
      p.charges = def.maxCharges;
      this.emit({ type: 'skip_timer', idx, cost });
      return { ok: true, cost };
    }
    if (def.isChest && p.unlockState === 'unlocking' && p.unlockUntil > now) {
      const remSec = Math.ceil((p.unlockUntil - now) / 1000);
      const cost = Math.max(1, Math.ceil(remSec / 30));
      if (s.gems < cost) return { ok: false, reason: 'no_gems', message: `需要 ${cost}💎 立刻开启宝箱！` };
      s.gems -= cost;
      p.unlockUntil = 0;
      p.unlockState = 'open';
      this.emit({ type: 'skip_timer', idx, cost });
      return { ok: true, cost };
    }
    return { ok: false };
  }

  // ===== 出售 & 一键撤回误卖 =====
  sellCell(idx) {
    const s = this.state;
    const p = s.board[idx];
    if (!p || p.cobweb || p.ice || p.bubble) return { ok: false };
    const def = ITEMS[p.itemId];
    if (!def || def.unsellable || def.isChest || def.isPickChest || def.isPiggy || def.isCurrency) {
      return { ok: false, reason: 'protected', message: '重要母体或宝箱已受保护，防止误删！' };
    }
    const price = Math.max(1, def.sellValue || 1);
    s.board[idx] = null;
    s.coins += price;
    s.lastSold = { itemId: p.itemId, price, cellIdx: idx };
    this.emit({ type: 'sell', idx, price, itemId: p.itemId });
    return { ok: true, price };
  }

  undoLastSell() {
    const s = this.state;
    const last = s.lastSold;
    if (!last) return { ok: false };
    if (s.coins < last.price) return { ok: false, reason: 'no_coins', message: '金币不足以撤回！' };
    const target = !s.board[last.cellIdx] ? last.cellIdx : this._findNearestEmpty(last.cellIdx);
    if (target === -1) return { ok: false, reason: 'board_full', message: '棋盘已满，无法撤回！' };
    s.coins -= last.price;
    s.board[target] = createPiece(last.itemId);
    s.lastSold = null;
    this.emit({ type: 'undo_sell', idx: target, itemId: last.itemId });
    return { ok: true };
  }

  // ===== 母体工坊（专存 Lv.1-4 部件）& 储物袋 =====
  storeToWorkshop(idx) {
    const s = this.state;
    const p = s.board[idx];
    if (!p || p.cobweb || p.ice || p.bubble) return { ok: false };
    const def = ITEMS[p.itemId];
    if (!def?.workshopAllowed) return { ok: false, reason: 'not_part', message: '仅限未激活的母体部件（Lv.1–4 / 橘苗 Lv.1–5）存入免费母体工坊！' };
    if (s.workshop.length >= s.workshopSlots) return { ok: false, reason: 'workshop_full', message: '母体工坊已满！可扩容或取出合成～' };
    s.workshop.push(p);
    s.board[idx] = null;
    this.emit({ type: 'workshop_in', idx });
    return { ok: true };
  }

  takeFromWorkshop(wIdx) {
    const s = this.state;
    if (wIdx < 0 || wIdx >= s.workshop.length) return { ok: false };
    const empty = this._findNearestEmpty(31);
    if (empty === -1) return { ok: false, reason: 'board_full', message: '棋盘没有空位啦！' };
    const [piece] = s.workshop.splice(wIdx, 1);
    s.board[empty] = piece;
    this.emit({ type: 'workshop_out', idx: empty });
    return { ok: true };
  }

  storeToBag(idx) {
    const s = this.state;
    const p = s.board[idx];
    if (!p || p.cobweb || p.ice || p.bubble) return { ok: false };
    if (s.bag.length >= s.bagSlots) return { ok: false, reason: 'bag_full', message: '储物袋已满！可花金币扩容！' };
    s.bag.push(p);
    s.board[idx] = null;
    this.emit({ type: 'bag_in', idx });
    return { ok: true };
  }

  takeFromBag(bIdx) {
    const s = this.state;
    if (bIdx < 0 || bIdx >= s.bag.length) return { ok: false };
    const empty = this._findNearestEmpty(31);
    if (empty === -1) return { ok: false, reason: 'board_full', message: '棋盘没有空位啦！' };
    const [piece] = s.bag.splice(bIdx, 1);
    s.board[empty] = piece;
    this.emit({ type: 'bag_out', idx: empty });
    return { ok: true };
  }

  expandBag() {
    const s = this.state;
    if (s.bagSlots >= 24) return { ok: false, reason: 'max' };
    const cost = 80 + (s.bagSlots - 8) * 55;
    if (s.coins < cost) return { ok: false, reason: 'no_coins', message: `需要 ${cost}🪙 扩充储物格！` };
    s.coins -= cost;
    s.bagSlots += 1;
    this.emit({ type: 'bag_expand', slots: s.bagSlots });
    return { ok: true, slots: s.bagSlots };
  }

  expandWorkshop() {
    const s = this.state;
    if (s.workshopSlots >= 16) return { ok: false, reason: 'max' };
    const cost = 20 + (s.workshopSlots - 8) * 15;
    if (s.gems < cost) return { ok: false, reason: 'no_gems', message: `需要 ${cost}💎 扩充工坊格！` };
    s.gems -= cost;
    s.workshopSlots += 1;
    this.emit({ type: 'workshop_expand', slots: s.workshopSlots });
    return { ok: true, slots: s.workshopSlots };
  }

  // ===== 奖励队列领取 =====
  claimRewardQueue() {
    const s = this.state;
    if (!s.rewardQueue.length) return { ok: false, reason: 'empty' };
    const empty = this._findNearestEmpty(31);
    if (empty === -1) return { ok: false, reason: 'board_full', message: '棋盘满啦，先腾出 1 个空位再领奖励！' };
    const itemId = s.rewardQueue.shift();
    s.board[empty] = createPiece(itemId);
    this.discover(itemId);
    this._checkAutoOrders();
    this.emit({ type: 'claim_queue', idx: empty, itemId });
    return { ok: true, idx: empty, itemId };
  }

  // ===== 顾客订单 + 好评热潮连击 + 自动隐藏高阶订单 =====
  _getActiveProductChains() {
    const active = new Set();
    for (const p of this.state.board) {
      if (!p || p.cobweb || p.ice || p.bubble) continue;
      const def = ITEMS[p.itemId];
      if (!def?.isGenerator) continue;
      if (def.chain === 'gen_coffee') {
        active.add('coffee');
        if (def.level >= 6) active.add('tea');
      } else if (def.chain === 'gen_bakery') {
        active.add('bread');
        if (def.level >= 6) active.add('fries');
      } else if (def.chain === 'gen_shell') active.add('shell');
      else if (def.chain === 'gen_float') active.add('float');
      else if (def.chain === 'gen_orange') active.add('orange');
      else if (def.chain === 'gen_seafood') active.add('seafood');
    }
    if (active.size === 0) {
      active.add('coffee');
      active.add('bread');
    }
    return [...active];
  }

  _generateOneOrder(slotIndex = 0) {
    const s = this.state;
    const chains = this._getActiveProductChains();
    const lv = s.level;
    const cust = ORDER_CUSTOMERS[(s.ordersCompleted + slotIndex + Math.floor(Math.random() * ORDER_CUSTOMERS.length)) % ORDER_CUSTOMERS.length];

    // 第一单/新手期温柔易完成，随等级渐进到高阶双品订单！
    const reqCount = (s.ordersCompleted < 2 || slotIndex === 0) ? 1 : (Math.random() < 0.52 ? 2 : 1);
    const items = [];
    let totalCoins = 0;
    let totalXp = 0;

    for (let i = 0; i < reqCount; i++) {
      const ch = chains[Math.floor(Math.random() * chains.length)];
      const maxLv = CHAINS[ch].maxLevel;
      let minReq = 2;
      let maxReq = Math.min(maxLv - 1, 3 + Math.floor(lv * 0.7));
      if (s.ordersCompleted < 3) { minReq = 2; maxReq = 3; }
      else if (slotIndex === 3 && lv >= 3) { minReq = Math.min(maxLv - 2, 4); maxReq = Math.min(maxLv - 1, 6 + Math.floor(lv * 0.4)); }
      const reqLv = Math.max(2, Math.min(maxLv, minReq + Math.floor(Math.random() * Math.max(1, maxReq - minReq + 1))));
      const itemId = `${ch}_${reqLv}`;
      items.push(itemId);
      // 玩家A调优：高阶订单（Lv.5+）金币回报按非线性丰厚增长，中后期装修爽快不卡死！
      const highTierMult = reqLv >= 5 ? (1 + (reqLv - 4) * 0.16) : 1;
      totalCoins += Math.round(ITEMS[itemId].orderValue * highTierMult);
      totalXp += reqLv * 5 + 4;
    }

    // 每完成 5 单后有概率触发限时 3 分钟加急高薪单（+35% 金币 + 额外赠 1 只 Lv.1 体力盒！）
    const isRush = s.ordersCompleted >= 4 && slotIndex === 2 && !s.orders.some((o) => o.isRush) && Math.random() < 0.35;

    return {
      id: `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      customerId: cust,
      items,
      coins: Math.round(totalCoins * (reqCount === 2 ? 1.18 : 1) * (isRush ? 1.35 : 1)),
      xp: totalXp,
      isAutoOrder: false,
      isRush,
      expiresAt: isRush ? (Date.now() + 180000) : 0,
      bonusItem: isRush ? 'chest_energy_1' : null,
    };
  }

  _refillOrders() {
    const s = this.state;
    const normal = s.orders.filter((o) => !o.isAutoOrder);
    while (normal.length < 4) {
      normal.push(this._generateOneOrder(normal.length));
    }
    const autos = s.orders.filter((o) => o.isAutoOrder);
    s.orders = [...autos, ...normal];
  }

  _checkAutoOrders() {
    const s = this.state;
    // 浪漫餐厅经典：2 份 6 级香橙派 (orange_6) 或 1 份满级极品自动弹出高额 VIP 订单！
    const counts = {};
    for (const p of s.board) {
      if (!p || p.cobweb || p.ice || p.bubble) continue;
      counts[p.itemId] = (counts[p.itemId] || 0) + 1;
    }
    const hasAuto = s.orders.some((o) => o.isAutoOrder);
    if (!hasAuto) {
      if ((counts['orange_6'] || 0) >= 2) {
        s.orders.unshift({
          id: `auto_${Date.now().toString(36)}`,
          customerId: 'grandma',
          items: ['orange_6', 'orange_6'],
          coins: 360,
          xp: 65,
          isAutoOrder: true,
          title: '🍊 蜜橘VIP收购单',
        });
      } else {
        for (const [itemId, c] of Object.entries(counts)) {
          const def = ITEMS[itemId];
          if (c >= 1 && def?.isProduct && def.level >= CHAINS[def.chain].maxLevel) {
            s.orders.unshift({
              id: `auto_${Date.now().toString(36)}`,
              customerId: 'mingxuan',
              items: [itemId],
              coins: Math.round(def.orderValue * 1.45),
              xp: 120,
              isAutoOrder: true,
              title: '👑 满级珍品高价收购',
            });
            break;
          }
        }
      }
    }
  }

  getOrderFulfillment(order) {
    const used = new Set();
    const matchedCells = [];
    for (const reqId of order.items) {
      let found = -1;
      for (let i = 0; i < BOARD_SIZE; i++) {
        if (used.has(i)) continue;
        const p = this.state.board[i];
        if (p && !p.cobweb && !p.ice && !p.bubble && p.itemId === reqId) {
          found = i;
          break;
        }
      }
      if (found !== -1) {
        used.add(found);
        matchedCells.push(found);
      } else {
        matchedCells.push(-1);
      }
    }
    return { ready: matchedCells.every((x) => x !== -1), matchedCells };
  }

  completeOrder(orderId) {
    const s = this.state;
    const idx = s.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return { ok: false };
    const order = s.orders[idx];
    const check = this.getOrderFulfillment(order);
    if (!check.ready) return { ok: false, reason: 'missing_items' };

    check.matchedCells.forEach((cellIdx) => { s.board[cellIdx] = null; });
    s.coins += order.coins;
    s.ordersCompleted += 1;
    s.dailyStats.orders = (s.dailyStats.orders || 0) + 1;
    if (order.bonusItem) s.rewardQueue.push(order.bonusItem);
    const leveledUp = this.addXp(order.xp);

    // 浪漫餐厅灵魂机制「智能好评热潮」：第 4 单连击自动雪中送炭，送出你当前最需要的高阶半成品！
    s.raveCount += 1;
    let raveBonus = null;
    if (s.raveCount >= 4) {
      s.raveCount = 0;
      const otherOrders = s.orders.filter((o) => o.id !== orderId);
      let smartItem = null;
      for (const oo of otherOrders) {
        const req = oo.items[0];
        const def = ITEMS[req];
        if (def?.isProduct) {
          const giftLv = Math.max(2, Math.min(5, def.level - 1));
          const candidate = `${def.chain}_${giftLv}`;
          if (ITEMS[candidate]) { smartItem = candidate; break; }
        }
      }
      raveBonus = smartItem || 'coffee_4';
      s.rewardQueue.push(raveBonus);
    }

    s.orders.splice(idx, 1);
    this._refillOrders();
    this._checkAutoOrders();
    this.advanceTutorial(2);
    this.emit({ type: 'order_complete', order, leveledUp, raveBonus });
    return { ok: true, coins: order.coins, leveledUp, raveBonus };
  }

  // ===== 二级地图装修 & 三套风格切换 =====
  renovateSpot(spotId, chosenStyle = 'blue') {
    const s = this.state;
    const found = getSpotById(spotId);
    if (!found) return { ok: false };
    const { area, spot } = found;
    if (!this.isAreaUnlocked(area.id)) return { ok: false, reason: 'area_locked' };

    const alreadyDone = !!s.renovated[spotId];
    if (alreadyDone) {
      // 已装修部位免费自由切换风格！
      s.renovated[spotId] = chosenStyle;
      s.areaStyle[area.id] = chosenStyle;
      this.emit({ type: 'restyle', areaId: area.id, spotId, style: chosenStyle });
      return { ok: true, restyled: true };
    }

    if (s.coins < spot.cost) {
      return { ok: false, reason: 'no_coins', need: spot.cost - s.coins };
    }
    s.coins -= spot.cost;
    s.renovated[spotId] = chosenStyle;
    s.areaStyle[area.id] = chosenStyle;
    s.dailyStats.renovates = (s.dailyStats.renovates || 0) + 1;

    const leveledUp = this.addXp(spot.reward?.xp || 30);
    if (spot.reward?.item) s.rewardQueue.push(spot.reward.item);

    // 检查是否刚解锁新的一级地图区域
    const totalDone = this.getTotalRenovatedCount();
    const newlyUnlockedAreas = AREAS.filter((a) => a.unlockMinRenovated === totalDone);
    this.advanceTutorial(3);

    this.emit({
      type: 'renovate',
      areaId: area.id,
      spotId,
      style: chosenStyle,
      rewardItem: spot.reward?.item || null,
      storyId: spot.storyId,
      leveledUp,
      newlyUnlockedAreas,
    });
    return { ok: true, rewardItem: spot.reward?.item, storyId: spot.storyId, leveledUp, newlyUnlockedAreas };
  }

  getNextPriorityTask() {
    for (const area of AREAS) {
      if (!this.isAreaUnlocked(area.id)) continue;
      for (const spot of area.spots) {
        if (!this.state.renovated[spot.id]) {
          return { area, spot };
        }
      }
    }
    return null;
  }

  // ===== 每日商店购买 =====
  buyShopOffer(offerId) {
    const s = this.state;
    const offer = DAILY_SHOP_OFFERS.find((o) => o.id === offerId);
    if (!offer) return { ok: false };
    const bought = s.shopBought[offerId] || 0;
    if (bought >= offer.limit) return { ok: false, reason: 'sold_out', message: '今日限购已达上限，明天再来吧！' };

    if (offer.currency === 'coins' && s.coins < offer.price) return { ok: false, reason: 'no_coins', message: '金币不足！' };
    if (offer.currency === 'gems' && s.gems < offer.price) return { ok: false, reason: 'no_gems', message: '钻石不足！' };

    if (offer.currency === 'coins') s.coins -= offer.price;
    if (offer.currency === 'gems') s.gems -= offer.price;
    s.shopBought[offerId] = bought + 1;

    if (offer.giveEnergy) s.energy += offer.giveEnergy;
    if (offer.itemId) s.rewardQueue.push(offer.itemId);

    this.emit({ type: 'shop_buy', offer });
    return { ok: true, offer };
  }

  // ===== 兑换码（NFKC 全角归一化 + 去空格，lxyno1 直接送 99999 钻！）=====
  redeemCode(raw) {
    const s = this.state;
    const code = String(raw || '').normalize('NFKC').replace(/\s+/g, '').toUpperCase();
    const reward = REDEEM_CODES[code];
    if (!reward) return { ok: false, reason: 'invalid', message: '无效的兑换码，请检查拼写！' };
    if (s.redeemedCodes[code]) return { ok: false, reason: 'used', message: '该兑换码已经领取过啦！' };

    s.redeemedCodes[code] = Date.now();
    if (reward.gems) s.gems += reward.gems;
    if (reward.coins) s.coins += reward.coins;
    if (reward.energy) s.energy += reward.energy;
    if (reward.items?.length) s.rewardQueue.push(...reward.items);

    this.emit({ type: 'redeem', code, reward });
    return { ok: true, code, reward };
  }

  // ===== 闲置合并提示对 =====
  findMergeHintPair() {
    const s = this.state;
    for (let i = 0; i < BOARD_SIZE; i++) {
      const a = s.board[i];
      if (!a || a.cobweb || a.ice || a.bubble) continue;
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (i === j) continue;
        if (this.canMerge(i, j)) {
          // 优先提示能解封蛛网的合并！
          if (s.board[j].cobweb) return [i, j];
        }
      }
    }
    for (let i = 0; i < BOARD_SIZE; i++) {
      const a = s.board[i];
      if (!a || a.cobweb || a.ice || a.bubble) continue;
      if (ITEMS[a.itemId]?.isTool) continue;
      for (let j = i + 1; j < BOARD_SIZE; j++) {
        if (this.canMerge(i, j)) return [i, j];
      }
    }
    return null;
  }

  // ===== 萌宠互动 & 2分钟海湾线索巡逻 =====
  petInteract(petId) {
    const s = this.state;
    s.petAffection[petId] = (s.petAffection[petId] || 1) + 1;
    s.energy += 2;
    this.emit({ type: 'pet', petId });
    return { ok: true, affection: s.petAffection[petId] };
  }

  startPetPatrol(petId, now = Date.now()) {
    const s = this.state;
    if (s.petPatrolUntil > now) return { ok: false, reason: 'busy' };
    s.petPatrolPet = petId;
    s.petPatrolUntil = now + 120000; // 2 分钟海湾巡逻
    this.emit({ type: 'pet_patrol_start', petId });
    return { ok: true, until: s.petPatrolUntil };
  }

  claimPetPatrol(now = Date.now()) {
    const s = this.state;
    if (!s.petPatrolPet || s.petPatrolUntil <= 0 || now < s.petPatrolUntil) return { ok: false };
    const pool = ['gen_coffee_1', 'gen_bakery_1', 'gen_shell_1', 'gen_orange_1', 'coin_2', 'energy_2'];
    const loot = pool[Math.floor(Math.random() * pool.length)];
    s.rewardQueue.push(loot);
    s.petAffection[s.petPatrolPet] = (s.petAffection[s.petPatrolPet] || 1) + 1;
    s.petPatrolUntil = 0;
    s.petPatrolPet = null;
    this.emit({ type: 'pet_patrol_claim', loot });
    return { ok: true, loot };
  }

  // ===== 每日委托进度 & 满百积分珍稀宝箱 =====
  getDailyPoints() {
    const s = this.state;
    let pts = 0;
    for (const t of DAILY_TASKS_TEMPLATE) {
      if (s.dailyClaimed[t.id]) pts += t.pts;
    }
    return pts;
  }

  getDailyClaimableCount() {
    const s = this.state;
    let n = 0;
    for (const t of DAILY_TASKS_TEMPLATE) {
      if (!s.dailyClaimed[t.id] && (s.dailyStats[t.metric] || 0) >= t.target) n++;
    }
    if (!s.dailyGrandClaimed && this.getDailyPoints() >= 100) n++;
    return n;
  }

  claimDailyTask(taskId) {
    const s = this.state;
    const t = DAILY_TASKS_TEMPLATE.find((x) => x.id === taskId);
    if (!t || s.dailyClaimed[taskId]) return { ok: false };
    if ((s.dailyStats[t.metric] || 0) < t.target) return { ok: false, reason: 'not_done' };
    s.dailyClaimed[taskId] = true;
    if (t.rewardCoins) s.coins += t.rewardCoins;
    if (t.rewardGems) s.gems += t.rewardGems;
    if (t.rewardEnergy) s.energy += t.rewardEnergy;
    this.emit({ type: 'daily_claim', taskId });
    return { ok: true, task: t };
  }

  claimDailyGrandChest() {
    const s = this.state;
    if (s.dailyGrandClaimed || this.getDailyPoints() < 100) return { ok: false };
    s.dailyGrandClaimed = true;
    const chest = Math.random() < 0.5 ? 'chest_red_1' : 'chest_green_1';
    s.rewardQueue.push(chest);
    s.gems += 8;
    this.emit({ type: 'daily_grand', chest });
    return { ok: true, chest };
  }

  // ===== 图鉴收集里程碑宝箱 =====
  claimAlbumMilestone(count) {
    const s = this.state;
    const ms = ALBUM_MILESTONES.find((m) => m.count === count);
    if (!ms || s.albumMilestonesClaimed[count]) return { ok: false };
    const seen = Object.keys(s.discovered).filter((k) => !!ITEMS[k]).length;
    if (seen < count) return { ok: false, reason: 'not_enough' };
    s.albumMilestonesClaimed[count] = true;
    s.rewardQueue.push(ms.rewardItem);
    this.emit({ type: 'album_milestone', ms });
    return { ok: true, ms };
  }
}
