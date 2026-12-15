/**
 * 弹窗控制器：10-12级合成树、3选1任选母体箱、母体工坊/储物袋、每日商店、171图鉴、萌宠与设置
 */

import { ITEMS, CHAINS, getChainItems } from '../data/items.js';
import { CHARACTERS, DAILY_SHOP_OFFERS, DAILY_TASKS_TEMPLATE, ALBUM_MILESTONES, PET_EPISODES } from '../data/story.js';
import { exportSaveCode, importSaveCode, clearSavedState } from '../core/storage.js';
import { resolveAssetUrl } from '../core/assets.js';
import { sound } from '../core/sound.js';
import { showToast } from './fx.js';

export class ModalManager {
  constructor(engine, onChanged) {
    this.engine = engine;
    this.onChanged = onChanged;
    this.backdrop = document.getElementById('modal-backdrop');
    this.titleEl = document.getElementById('modal-title');
    this.bodyEl = document.getElementById('modal-body');
    this.closeBtn = document.getElementById('btn-modal-close');

    this.closeBtn.addEventListener('click', () => { sound.tap(); this.close(); });
    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) { sound.tap(); this.close(); }
    });
  }

  open(title, html) {
    this.titleEl.textContent = title;
    this.bodyEl.innerHTML = html;
    this.backdrop.classList.add('show');
    this.bodyEl.scrollTop = 0;
  }

  close() {
    if (this.engine.state.pendingPick) {
      this.engine.cancelPickChest();
    }
    this.backdrop.classList.remove('show');
  }

  // ===== 1. 完整 10-12 级可视化合成链树 =====
  openChain(chainId, highlightItemId = null) {
    const chain = CHAINS[chainId];
    if (!chain) return;
    const list = getChainItems(chainId);
    const s = this.engine.state;
    const sourceGen = chain.sourceGen ? CHAINS[chain.sourceGen] : null;

    const tip = chain.desc
      || (sourceGen
        ? `⚡ 来源母体：「${sourceGen.name}」（Lv.${sourceGen.activeFrom} 起激活产出，点击下方可直达该母体 10 级树！）`
        : '两两相同物品拖拽合成，最高等级价值翻倍！');

    const nodesHtml = list.map((it) => {
      const seen = !!s.discovered[it.id];
      const cur = it.id === highlightItemId;
      const isActiveGen = !!it.isGenerator;
      return `
        <div class="chain-node ${cur ? 'current' : ''} ${isActiveGen ? 'active-gen' : ''} ${seen ? '' : 'locked'}">
          <span class="lv">Lv.${it.level}</span>
          <img src="${resolveAssetUrl(it.icon)}" alt="${it.name}" />
          <div class="nm">${seen || cur ? it.name : '???'}</div>
          ${it.isGenerator ? `<span style="font-size:9px;font-weight:900;color:#C46B06;">⚡${it.maxCharges}次</span>` : ''}
          ${it.isGeneratorPart ? `<span style="font-size:9px;font-weight:800;color:#7B5B44;">🔧部件</span>` : ''}
          ${it.isChest || it.isPiggy ? `<span style="font-size:9px;font-weight:900;color:#1F9438;">🎁×${it.taps}次</span>` : ''}
          ${it.isPickChest ? `<span style="font-size:9px;font-weight:900;color:#7A42E0;">选Lv.${it.pickLevel}</span>` : ''}
        </div>
      `;
    }).join('');

    const jumpBtn = sourceGen
      ? `<button class="gh-btn gh-btn-purple gh-btn-sm" id="btn-jump-source" style="width:100%;">查看来源母体：${sourceGen.name}（10级）</button>`
      : '';

    this.open(`📖 ${chain.name}（共 ${list.length} 级）`, `
      <div class="m-tip-banner">${tip}</div>
      ${jumpBtn}
      <div class="chain-grid">${nodesHtml}</div>
    `);

    document.getElementById('btn-jump-source')?.addEventListener('click', () => {
      sound.tap();
      this.openChain(sourceGen.id);
    });
  }

  // ===== 2. 3选1 母体任选宝箱 =====
  openPickChest() {
    const pick = this.engine.state.pendingPick;
    if (!pick) return;
    const cardsHtml = pick.options.map((itemId) => {
      const def = ITEMS[itemId];
      const ch = CHAINS[def.chain];
      return `
        <div class="pick-card" data-pick="${itemId}">
          <img src="${resolveAssetUrl(def.icon)}" alt="${def.name}" />
          <div style="font-size:12px;font-weight:900;color:#4A2715;">${def.name}</div>
          <div style="font-size:10px;font-weight:800;color:#966343;">${ch.name} Lv.${def.level}</div>
          <button class="gh-btn gh-btn-green gh-btn-sm" style="width:100%;">选这个</button>
        </div>
      `;
    }).join('');

    this.open('🎁 母体任选宝箱（3 选 1）', `
      <div class="m-tip-banner">从下方 3 个母体系列中任选 1 枚高阶部件，加速冲刺 10 级终极母体！</div>
      <div class="pick-grid">${cardsHtml}</div>
    `);

    this.bodyEl.querySelectorAll('[data-pick]').forEach((el) => {
      el.addEventListener('click', () => {
        const chosen = el.dataset.pick;
        const r = this.engine.choosePickChestOption(chosen);
        if (r.ok) {
          sound.chest();
          showToast(`🎉 已领取「${ITEMS[chosen].name}」！`);
          this.backdrop.classList.remove('show');
          this.onChanged();
        }
      });
    });
  }

  // ===== 3. 母体工坊 & 通用储物袋 =====
  openStorage(tab = 'workshop') {
    const s = this.engine.state;
    const isWork = tab === 'workshop';
    const list = isWork ? s.workshop : s.bag;
    const maxSlots = isWork ? s.workshopSlots : s.bagSlots;
    const expandCost = isWork ? (20 + (s.workshopSlots - 8) * 15) : (80 + (s.bagSlots - 8) * 55);
    const canExpand = isWork ? s.workshopSlots < 16 : s.bagSlots < 24;

    // 统计棋盘上已有的未冰封/非气泡棋子，用于给工坊/储物袋打「↑可合」智能标签！
    const onBoardIds = new Set();
    s.board.forEach((p) => { if (p && !p.ice && !p.bubble) onBoardIds.add(p.itemId); });

    let slotsHtml = '';
    for (let i = 0; i < maxSlots; i++) {
      const piece = list[i];
      if (piece) {
        const def = ITEMS[piece.itemId];
        const canMergeNow = onBoardIds.has(piece.itemId);
        slotsHtml += `
          <div class="storage-slot filled" data-take="${i}" title="点击取出到棋盘">
            ${canMergeNow ? '<span class="slot-merge-tag">↑可合</span>' : ''}
            <img src="${resolveAssetUrl(def.icon)}" alt="${def.name}" />
            <span class="slot-lv">Lv.${def.level}</span>
          </div>
        `;
      } else {
        slotsHtml += `<div class="storage-slot"><span style="font-size:18px;opacity:0.35;">＋</span></div>`;
      }
    }

    this.open(isWork ? '🔧 母体工坊（免费存部件）' : '🎒 私人储物袋', `
      <div class="storage-tabs">
        <button class="storage-tab ${isWork ? 'active' : ''}" id="tab-st-work">🔧 母体工坊 (${s.workshop.length}/${s.workshopSlots})</button>
        <button class="storage-tab ${!isWork ? 'active' : ''}" id="tab-st-bag">🎒 储物袋 (${s.bag.length}/${s.bagSlots})</button>
      </div>
      <div class="m-tip-banner">
        ${isWork
          ? '专属存放未激活的母体部件（Lv.1–4 / 橘苗 Lv.1–5），彻底解放 7×9 棋盘空间！点击任意已存图标即可取回棋盘。'
          : '可存放任意高阶食物、待合成的 1–3 级宝箱与神具！点击已存图标即可取回棋盘。'}
      </div>
      ${isWork ? '<button class="gh-btn gh-btn-blue gh-btn-sm" id="btn-batch-work-modal">✨ 一键收纳棋盘全部母体部件</button>' : ''}
      <div class="storage-grid">${slotsHtml}</div>
      ${canExpand
        ? `<button class="gh-btn ${isWork ? 'gh-btn-purple' : 'gh-btn-gold'}" id="btn-expand-storage">＋ 扩充 1 格（${isWork ? `💎${expandCost}` : `🪙${expandCost}`}）</button>`
        : `<div style="text-align:center;font-size:12px;font-weight:800;color:#22A83C;">✨ 已扩充至满格！</div>`}
    `);

    document.getElementById('tab-st-work').addEventListener('click', () => { sound.tap(); this.openStorage('workshop'); });
    document.getElementById('tab-st-bag').addEventListener('click', () => { sound.tap(); this.openStorage('bag'); });
    document.getElementById('btn-batch-work-modal')?.addEventListener('click', () => {
      const r = this.engine.batchStoreWorkshop();
      if (!r.ok) { sound.error(); showToast('棋盘上暂无可收纳的未激活部件或工坊已满！'); return; }
      sound.chest();
      showToast(`🔧 已一键收纳 ${r.moved} 枚母体部件进工坊！`);
      this.onChanged();
      this.openStorage('workshop');
    });

    this.bodyEl.querySelectorAll('[data-take]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.take);
        const r = isWork ? this.engine.takeFromWorkshop(idx) : this.engine.takeFromBag(idx);
        if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
        sound.spawn();
        this.onChanged();
        this.openStorage(tab);
      });
    });

    document.getElementById('btn-expand-storage')?.addEventListener('click', () => {
      const r = isWork ? this.engine.expandWorkshop() : this.engine.expandBag();
      if (!r.ok && r.message) { sound.error(); showToast(r.message); return; }
      sound.chest();
      showToast('✨ 成功扩充 1 个格子！');
      this.onChanged();
      this.openStorage(tab);
    });
  }

  // ===== 4. 每日特惠商店 =====
  openShop() {
    const s = this.engine.state;
    const cardsHtml = DAILY_SHOP_OFFERS.map((offer) => {
      const bought = s.shopBought[offer.id] || 0;
      const soldOut = bought >= offer.limit;
      const iconPath = offer.itemId ? ITEMS[offer.itemId].icon : 'assets/icons/energy_5.png';
      const coinIco = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />`;
      const gemIco = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/gem_1.png')}" alt="" />`;
      const priceLabel = offer.currency === 'free'
        ? '免费领取'
        : (offer.currency === 'coins' ? `${coinIco} ${offer.price}` : `${gemIco} ${offer.price}`);
      const btnCls = offer.currency === 'free' ? 'gh-btn-green' : (offer.currency === 'coins' ? 'gh-btn-gold' : 'gh-btn-pink');
      return `
        <div class="shop-item">
          <span class="shop-badge">${offer.badge}</span>
          <img src="${resolveAssetUrl(iconPath)}" alt="${offer.name}" />
          <div class="sn">${offer.name}</div>
          <div class="sd">${offer.desc}</div>
          <button class="gh-btn ${btnCls} gh-btn-sm" data-buy="${offer.id}" ${soldOut ? 'disabled' : ''} style="width:100%;">
            ${soldOut ? '今日已领完' : `${priceLabel} (${offer.limit - bought})`}
          </button>
        </div>
      `;
    }).join('');

    this.open('🛍️ 海风每日补给站', `
      <div class="m-tip-banner">💡 长期囤箱攻略：红/绿/体力箱均为 <b>1→2→3→4 级（8合1传说满箱）</b>，每天坚持领免费体力盒、存袋慢慢合成最爽！</div>
      <div class="shop-grid">${cardsHtml}</div>
    `);

    this.bodyEl.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = this.engine.buyShopOffer(btn.dataset.buy);
        if (!res.ok) {
          if (res.message) { sound.error(); showToast(res.message); }
          return;
        }
        sound.chest();
        showToast(res.offer.giveEnergy ? `⚡ 已补充 +${res.offer.giveEnergy} 体力！` : `🎁 「${res.offer.name}」已发放到厨房待领队列！`);
        this.onChanged();
        this.openShop();
      });
    });
  }

  // ===== 5. 全 171 枚图鉴百科 =====
  openAlbum(cat = 'generator') {
    const s = this.engine.state;
    const totalAll = Object.keys(ITEMS).length;
    const totalSeen = Object.keys(s.discovered).filter((k) => !!ITEMS[k]).length;

    const cats = [
      { id: 'generator', label: '⚡ 10级母体 (60)' },
      { id: 'product',   label: '🍰 美食藏品 (79)' },
      { id: 'chest',     label: '🎁 4级宝箱/金猪 (22)' },
      { id: 'currency',  label: '💎 货币神具 (18)' },
    ];
    const chains = Object.values(CHAINS).filter((c) => (cat === 'currency' ? (c.category === 'currency' || c.category === 'tool') : c.category === cat));

    const sectionsHtml = chains.map((ch) => {
      const list = getChainItems(ch.id);
      const seenCount = list.filter((it) => !!s.discovered[it.id]).length;
      const nodes = list.map((it) => {
        const seen = !!s.discovered[it.id];
        return `
          <div class="chain-node ${it.isGenerator ? 'active-gen' : ''} ${seen ? '' : 'locked'}" data-inspect="${ch.id}|${it.id}" style="cursor:pointer;">
            <span class="lv">Lv.${it.level}</span>
            <img src="${resolveAssetUrl(it.icon)}" alt="${it.name}" />
            <div class="nm">${seen ? it.name : '???'}</div>
          </div>
        `;
      }).join('');
      return `
        <div class="m-section">
          <div class="m-section-title">
            <span>${ch.name}</span>
            <span style="color:#22A83C;font-size:11.5px;">${seenCount}/${list.length}</span>
          </div>
          <div class="chain-grid">${nodes}</div>
        </div>
      `;
    }).join('');

    // 图鉴里程碑稀缺宝箱条
    const milestonesHtml = ALBUM_MILESTONES.map((ms) => {
      const claimed = !!s.albumMilestonesClaimed[ms.count];
      const ready = !claimed && totalSeen >= ms.count;
      const it = ITEMS[ms.rewardItem];
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed #EAD4B0;">
          <div style="display:flex;align-items:center;gap:7px;">
            <img src="${resolveAssetUrl(it.icon)}" style="width:30px;height:30px;object-fit:contain;" alt="" />
            <div style="font-size:11.5px;font-weight:900;color:#4A2715;">${ms.label}</div>
          </div>
          <button class="gh-btn ${ready ? 'gh-btn-green' : 'gh-btn-cream'} gh-btn-sm" data-album-ms="${ms.count}" ${ready ? '' : 'disabled'}>
            ${claimed ? '已领取' : (ready ? '领取宝箱' : `${totalSeen}/${ms.count}`)}
          </button>
        </div>
      `;
    }).join('');

    this.open(`📖 全量图鉴（已收集 ${totalSeen}/${totalAll}）`, `
      <div class="m-tip-banner">✨ 每解锁 1 枚全新图鉴立刻送 <b>+1💎</b>，达到里程碑额外领取稀缺宝箱冲刺 4 级传说宝库！</div>
      <div class="m-section">
        <div class="m-section-title"><span>🏆 图鉴收集里程碑宝箱</span><span style="color:#E07B16;font-size:11px;">长线囤箱通道</span></div>
        ${milestonesHtml}
      </div>
      <div class="album-tabs">
        ${cats.map((c) => `<button class="album-pill ${c.id === cat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`).join('')}
      </div>
      ${sectionsHtml}
    `);

    this.bodyEl.querySelectorAll('[data-album-ms]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cnt = Number(btn.dataset.albumMs);
        const r = this.engine.claimAlbumMilestone(cnt);
        if (r.ok) {
          sound.chest();
          showToast(`🎉 领取「${ITEMS[r.ms.rewardItem].name}」已送入待领队列！`, 2600);
          this.onChanged();
          this.openAlbum(cat);
        }
      });
    });

    this.bodyEl.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => { sound.tap(); this.openAlbum(btn.dataset.cat); });
    });
    this.bodyEl.querySelectorAll('[data-inspect]').forEach((el) => {
      el.addEventListener('click', () => {
        const [cid, iid] = el.dataset.inspect.split('|');
        sound.tap();
        this.openChain(cid, iid);
      });
    });
  }

  // ===== 5.5 每日委托任务与满百积分稀缺宝箱 =====
  openDailyTasks() {
    const s = this.engine.state;
    const pts = this.engine.getDailyPoints();
    const grandReady = !s.dailyGrandClaimed && pts >= 100;

    const tasksHtml = DAILY_TASKS_TEMPLATE.map((t) => {
      const cur = Math.min(t.target, s.dailyStats[t.metric] || 0);
      const claimed = !!s.dailyClaimed[t.id];
      const ready = !claimed && cur >= t.target;
      const coinIco = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/coin_1.png')}" alt="" />`;
      const gemIco = `<img class="inline-ico" src="${resolveAssetUrl('assets/icons/gem_1.png')}" alt="" />`;
      const rew = t.rewardCoins ? `+${t.rewardCoins}${coinIco}` : (t.rewardGems ? `+${t.rewardGems}${gemIco}` : `+${t.rewardEnergy}⚡`);
      return `
        <div class="m-section" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:900;color:#4A2715;">${t.title}</div>
            <div style="font-size:11px;font-weight:800;color:#8E5C3A;margin-top:2px;">进度 ${cur}/${t.target} · 奖励 ${rew} +${t.pts}积分</div>
          </div>
          <button class="gh-btn ${ready ? 'gh-btn-green' : 'gh-btn-cream'} gh-btn-sm" data-daily-claim="${t.id}" ${ready ? '' : 'disabled'}>
            ${claimed ? '已领' : (ready ? '领取' : `${cur}/${t.target}`)}
          </button>
        </div>
      `;
    }).join('');

    this.open('📋 每日海风委托（赚稀缺宝箱）', `
      <div class="m-section" style="background:linear-gradient(180deg,#FFFDF3 0%,#FFF0C8 100%);border-color:#EBB956;">
        <div class="m-section-title">
          <span>🎁 今日百积分稀缺宝箱</span>
          <span style="color:#C8640A;">${pts} / 100 分</span>
        </div>
        <div style="height:10px;border-radius:99px;background:rgba(110,62,34,0.18);overflow:hidden;margin-bottom:8px;">
          <div style="height:100%;width:${Math.min(100, pts)}%;background:linear-gradient(90deg,#52E06B,#FFB845);border-radius:99px;"></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:11.5px;font-weight:800;color:#6E3E22;">满 100 分必得 1 只稀缺红/绿补给盒 + 8💎！</span>
          <button id="btn-daily-grand" class="gh-btn ${grandReady ? 'gh-btn-pink' : 'gh-btn-cream'} gh-btn-sm" ${grandReady ? '' : 'disabled'}>
            ${s.dailyGrandClaimed ? '今日已领' : (grandReady ? '🎁 领取宝箱' : '继续加油')}
          </button>
        </div>
      </div>
      ${tasksHtml}
    `);

    this.bodyEl.querySelectorAll('[data-daily-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = this.engine.claimDailyTask(btn.dataset.dailyClaim);
        if (r.ok) {
          sound.coin();
          showToast(`✅ 委托完成！+${r.task.pts} 积分！`);
          this.onChanged();
          this.openDailyTasks();
        }
      });
    });

    document.getElementById('btn-daily-grand')?.addEventListener('click', () => {
      const r = this.engine.claimDailyGrandChest();
      if (r.ok) {
        sound.chest();
        showToast(`🎁 满百积分大礼：「${ITEMS[r.chest].name}」已发放到厨房队列 +8💎！`, 3000);
        this.onChanged();
        this.openDailyTasks();
      }
    });
  }

  // ===== 6. 萌宠互动、海湾巡逻与悬疑支线剧场 =====
  openPets() {
    const s = this.engine.state;
    const now = Date.now();
    const naigai = CHARACTERS.naigai;
    const buding = CHARACTERS.buding;
    const patrolling = s.petPatrolUntil > now;
    const patrolReady = s.petPatrolPet && s.petPatrolUntil > 0 && now >= s.petPatrolUntil;
    const remSec = patrolling ? Math.ceil((s.petPatrolUntil - now) / 1000) : 0;

    const episodesHtml = PET_EPISODES.map((ep) => {
      const aff = s.petAffection[ep.pet] || 1;
      const unlocked = aff >= ep.needAff;
      return `
        <div style="padding:7px 9px;border-radius:12px;background:${unlocked ? '#FFF9EB' : '#F2ECE4'};border:1px solid #E6CFA8;margin-bottom:6px;">
          <div style="font-size:12px;font-weight:900;color:${unlocked ? '#5E2F10' : '#8A7B70'};">${unlocked ? '📖' : '🔒'} ${ep.title}</div>
          <div style="font-size:11px;font-weight:700;color:#7A5134;margin-top:3px;line-height:1.45;">
            ${unlocked ? ep.text : `与${ep.pet === 'naigai' ? '奶盖' : '布丁'}亲密度达 Lv.${ep.needAff} 解锁该悬疑线索！`}
          </div>
        </div>
      `;
    }).join('');

    this.open('🐾 萌宠小侦探 · 海湾巡逻与线索剧场', `
      <div class="pet-card">
        <img src="${resolveAssetUrl(naigai.portrait)}" alt="奶盖" />
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:900;">奶盖 · 布偶小侦探（亲密度 Lv.${s.petAffection.naigai || 1}）</div>
          <div style="font-size:11.5px;color:#7A5134;margin:3px 0 7px;">“喵呜～留两台 Lv.5/6 咖啡机交替产棋，总产能比急着合一台更高哟！”</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="gh-btn gh-btn-blue gh-btn-sm" data-pet="naigai">🐟 抚摸 (+2⚡)</button>
            <button class="gh-btn gh-btn-purple gh-btn-sm" data-patrol="naigai" ${patrolling || patrolReady ? 'disabled' : ''}>🧭 巡逻寻宝</button>
          </div>
        </div>
      </div>
      <div class="pet-card">
        <img src="${resolveAssetUrl(buding.portrait)}" alt="布丁" />
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:900;">布丁 · 元气小柯基（亲密度 Lv.${s.petAffection.buding || 1}）</div>
          <div style="font-size:11.5px;color:#7A5134;margin:3px 0 7px;">“汪汪！宝箱共 4 级，坚持攒齐 8 只合出 4 级传说宝库最过瘾！”</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="gh-btn gh-btn-gold gh-btn-sm" data-pet="buding">🦴 抱抱 (+2⚡)</button>
            <button class="gh-btn gh-btn-purple gh-btn-sm" data-patrol="buding" ${patrolling || patrolReady ? 'disabled' : ''}>🧭 巡逻寻宝</button>
          </div>
        </div>
      </div>
      ${patrolling || patrolReady ? `
        <div class="m-section" style="display:flex;align-items:center;justify-content:space-between;background:#EEF9FF;border-color:#9AD6F5;">
          <span style="font-size:12px;font-weight:900;color:#145882;">
            ${patrolReady ? '🎁 萌宠巡逻满载而归！带回了母体零件/好礼！' : `🧭 正在海湾嗅探线索… 剩余 ${Math.floor(remSec / 60)}:${String(remSec % 60).padStart(2, '0')}`}
          </span>
          ${patrolReady ? '<button id="btn-claim-patrol" class="gh-btn gh-btn-green gh-btn-sm">领取战利品</button>' : ''}
        </div>
      ` : ''}
      <div class="m-section">
        <div class="m-section-title">🕵️‍♀️ 萌宠悬疑支线剧场</div>
        ${episodesHtml}
      </div>
      <div class="m-section">
        <div class="m-section-title">🏆 浪漫餐厅老鸟四大高阶秘籍</div>
        <div style="font-size:11.5px;line-height:1.6;color:#5E371D;font-weight:700;">
          1. <b>4级宝箱 8 合 1 传说宝库</b>：红/绿/体力箱均有 4 级（5次→9次→16次→30次），存进储物袋一路合至 4 级直接爆 Lv.3–4 母体与神具！<br/>
          2. <b>存钱罐 4 级连环白嫖术</b>：1级点4留1 → 2级点6留2 → 3级点10留3 → 4级大帝猪狂爆 26 次金山与彩钻！<br/>
          3. <b>剪刀重置冷却</b>：金剪刀拖到刚进入冷却的高级母体上拆分再合并，直接零冷却满血复活！<br/>
          4. <b>零体力橘子树阵</b>：橘子树 Lv.6+ 不用耗体力自动掉蜜橘，攒两份 6 级焦糖橘子派触发 360🪙 VIP 自动单！
        </div>
      </div>
    `);

    this.bodyEl.querySelectorAll('[data-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.pet;
        this.engine.petInteract(pid);
        sound.coin();
        showToast(pid === 'naigai' ? '🐾 奶盖蹭了蹭你的手心，精力 +2⚡！' : '🐾 布丁开心转圈圈，精力 +2⚡！');
        this.onChanged();
        this.openPets();
      });
    });

    this.bodyEl.querySelectorAll('[data-patrol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.patrol;
        const r = this.engine.startPetPatrol(pid);
        if (r.ok) {
          sound.tap();
          showToast(`🧭 ${pid === 'naigai' ? '奶盖' : '布丁'}出发去海湾巡逻寻宝啦（2分钟返回）！`);
          this.openPets();
        }
      });
    });

    document.getElementById('btn-claim-patrol')?.addEventListener('click', () => {
      const r = this.engine.claimPetPatrol();
      if (r.ok) {
        sound.chest();
        showToast(`🎁 巡逻收获「${ITEMS[r.loot].name}」已发放到厨房队列！`);
        this.onChanged();
        this.openPets();
      }
    });
  }

  // ===== 7. 设置、兑换码与存档备份 =====
  openSettings() {
    const s = this.engine.state;
    this.open('⚙️ 游戏设置与福利兑换', `
      <div class="m-section">
        <div class="m-section-title">🎁 礼遇兑换码</div>
        <div class="redeem-row">
          <input id="redeem-input" class="redeem-input" type="text" placeholder="输入兑换码（区分大小写无关）" autocomplete="off" />
          <button id="btn-redeem" class="gh-btn gh-btn-pink gh-btn-sm">兑换</button>
        </div>
        <div style="margin-top:6px;font-size:11px;font-weight:700;color:#8D5E3C;">
          公开迎新码：<code>WELCOME</code> · <code>GOSSIP100</code> · <code>XMAS2026</code>
        </div>
      </div>
      <div class="m-section" style="display:flex;align-items:center;justify-content:space-between;">
        <div>
          <div style="font-size:13px;font-weight:900;">🔊 交互与合成音效</div>
          <div style="font-size:11px;color:#8D5E3C;font-weight:700;">开关清脆合成音效与开箱礼花声</div>
        </div>
        <button id="btn-toggle-mute" class="gh-btn ${s.muted ? 'gh-btn-cream' : 'gh-btn-green'} gh-btn-sm">${s.muted ? '已静音' : '已开启'}</button>
      </div>
      <div class="m-section">
        <div class="m-section-title">💾 存档导入 / 导出（跨设备同步）</div>
        <div style="display:flex;gap:8px;margin-bottom:8px;">
          <button id="btn-export-save" class="gh-btn gh-btn-blue gh-btn-sm" style="flex:1;">复制存档码</button>
          <button id="btn-reset-save" class="gh-btn gh-btn-cream gh-btn-sm">重置新档</button>
        </div>
        <div class="redeem-row">
          <input id="import-input" class="redeem-input" type="text" placeholder="粘贴 GH2:... 存档码导入" />
          <button id="btn-import-save" class="gh-btn gh-btn-gold gh-btn-sm">导入</button>
        </div>
      </div>
    `);

    document.getElementById('btn-redeem').addEventListener('click', () => {
      const val = document.getElementById('redeem-input').value;
      const res = this.engine.redeemCode(val);
      if (!res.ok) {
        sound.error();
        showToast(res.message);
        return;
      }
      sound.chest();
      const parts = [];
      if (res.reward.gems) parts.push(`+${res.reward.gems}💎`);
      if (res.reward.coins) parts.push(`+${res.reward.coins}🪙`);
      if (res.reward.energy) parts.push(`+${res.reward.energy}⚡`);
      if (res.reward.items?.length) parts.push(`+${res.reward.items.length}件宝箱好礼`);
      showToast(`🎉 兑换成功「${res.reward.title}」：${parts.join(' ')}！`, 3400);
      document.getElementById('redeem-input').value = '';
      this.onChanged();
    });

    document.getElementById('btn-toggle-mute').addEventListener('click', () => {
      s.muted = !s.muted;
      sound.setMuted(s.muted);
      this.engine.emit({ type: 'mute' });
      this.openSettings();
    });

    document.getElementById('btn-export-save').addEventListener('click', async () => {
      const code = exportSaveCode(this.engine.state);
      try {
        await navigator.clipboard.writeText(code);
        showToast('✅ 存档码已复制到剪贴板！');
      } catch {
        document.getElementById('import-input').value = code;
        showToast('📋 存档码已填入下方输入框，请全选复制！');
      }
    });

    document.getElementById('btn-import-save').addEventListener('click', () => {
      const parsed = importSaveCode(document.getElementById('import-input').value);
      if (!parsed) { sound.error(); showToast('存档码格式无效（需以 GH2: 开头）！'); return; }
      this.engine.state = parsed;
      this.engine._ensureIntegrity();
      this.engine.emit({ type: 'import' });
      sound.chest();
      showToast('✅ 存档已成功导入！');
      this.close();
      this.onChanged();
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      clearSavedState();
      location.reload();
    });
  }
}
