/**
 * 弹窗控制器：10-12级合成树、3选1任选母体箱、母体工坊/储物袋、每日商店、171图鉴、萌宠与设置
 */

import { ITEMS, CHAINS, getChainItems } from '../data/items.js';
import { CHARACTERS, DAILY_SHOP_OFFERS } from '../data/story.js';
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
    const expandCost = isWork ? (20 + (s.workshopSlots - 8) * 15) : (80 + (s.bagSlots - 6) * 65);
    const canExpand = isWork ? s.workshopSlots < 16 : s.bagSlots < 18;

    let slotsHtml = '';
    for (let i = 0; i < maxSlots; i++) {
      const piece = list[i];
      if (piece) {
        const def = ITEMS[piece.itemId];
        slotsHtml += `
          <div class="storage-slot filled" data-take="${i}" title="点击取出到棋盘">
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
          : '可存放任意高阶食物、待合并的 1 级宝箱与神具！点击已存图标即可取回棋盘。'}
      </div>
      <div class="storage-grid">${slotsHtml}</div>
      ${canExpand
        ? `<button class="gh-btn ${isWork ? 'gh-btn-purple' : 'gh-btn-gold'}" id="btn-expand-storage">＋ 扩充 1 格（${isWork ? `💎${expandCost}` : `🪙${expandCost}`}）</button>`
        : `<div style="text-align:center;font-size:12px;font-weight:800;color:#22A83C;">✨ 已扩充至满格！</div>`}
    `);

    document.getElementById('tab-st-work').addEventListener('click', () => { sound.tap(); this.openStorage('workshop'); });
    document.getElementById('tab-st-bag').addEventListener('click', () => { sound.tap(); this.openStorage('bag'); });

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
      <div class="m-tip-banner">💡 浪漫餐厅必做日常：每天先免费领【蓝色体力盒】攒着合 3 级，再用 25💎 买【小猪存钱罐】点 4 次再合 2 级！</div>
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
      { id: 'chest',     label: '🎁 宝箱存钱罐 (14)' },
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

    this.open(`📖 全量图鉴（已收集 ${totalSeen}/${totalAll}）`, `
      <div class="album-tabs">
        ${cats.map((c) => `<button class="album-pill ${c.id === cat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`).join('')}
      </div>
      ${sectionsHtml}
    `);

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

  // ===== 6. 萌宠互动 & 大神秘籍 =====
  openPets() {
    const s = this.engine.state;
    const naigai = CHARACTERS.naigai;
    const buding = CHARACTERS.buding;
    this.open('🐾 萌宠小侦探 & 浪漫餐厅进阶秘籍', `
      <div class="pet-card">
        <img src="${resolveAssetUrl(naigai.portrait)}" alt="奶盖" />
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:900;">奶盖 · 布偶小侦探（亲密度 Lv.${s.petAffection.naigai || 1}）</div>
          <div style="font-size:11.5px;color:#7A5134;margin:3px 0 7px;">“喵呜～记得留两台 Lv.5/6 咖啡机交替点，总产能比急着合一台高哦！”</div>
          <button class="gh-btn gh-btn-blue gh-btn-sm" data-pet="naigai">🐟 摸摸奶盖 (+2⚡)</button>
        </div>
      </div>
      <div class="pet-card">
        <img src="${resolveAssetUrl(buding.portrait)}" alt="布丁" />
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:900;">布丁 · 元气小柯基（亲密度 Lv.${s.petAffection.buding || 1}）</div>
          <div style="font-size:11.5px;color:#7A5134;margin:3px 0 7px;">“汪汪！升级奇数级送红箱、偶数级送绿箱，两只合 2 级再解封最爽啦！”</div>
          <button class="gh-btn gh-btn-gold gh-btn-sm" data-pet="buding">🦴 抱抱布丁 (+2⚡)</button>
        </div>
      </div>
      <div class="m-section">
        <div class="m-section-title">🏆 老玩家四大高阶技巧</div>
        <div style="font-size:12px;line-height:1.65;color:#5E371D;font-weight:700;">
          1. <b>双箱合二再开</b>：1 级绿箱/红箱千万别急着点开，合到 2 级爆 20–24 次高阶母体部件！<br/>
          2. <b>存钱罐白嫖术</b>：1 级小猪先点 4 次留 1 次，再两只合 2 级点 6 次，最后合 3 级皇家金猪！<br/>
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
