/**
 * 《海风浪漫餐厅 · 重制典藏版》全量物品与10级母体数据库
 * 完全对标《浪漫餐厅 (Gossip Harbor)》数值结构：
 * - 6 大 10 级母体（Lv.1–4 未激活部件可存母体工坊，Lv.5–10 激活产出，橘子树 Lv.6–10 零体力自动生长）
 * - 8 大核心产线（最高 12 级）含副产线（咖啡机副产红茶、烘焙篮副产薯条、渔网母体产一次性鲜活海产网）
 * - 6 大可合成宝箱与存钱罐（1级合2级收益×2.5，支持倒计时解封、3选1自选箱、安全点击存钱罐）
 * - 3 大可合成货币资源（金币5级、钻石4级、体力瓶5级满级+100⚡）+ 3 大策略神具（金剪刀/彩虹宝石/沙漏）
 */

export const CHAINS = {
  // ===== 6 大 10 级母体家族 =====
  gen_coffee: { id: 'gen_coffee', name: '咖啡机母体', category: 'generator', maxLevel: 10, activeFrom: 5, accent: '#8D5532', desc: 'Lv.1–4 为可存工坊部件；合至 Lv.5 正式产咖啡，Lv.6+ 兼产英式红茶！' },
  gen_bakery: { id: 'gen_bakery', name: '烘焙餐篮母体', category: 'generator', maxLevel: 10, activeFrom: 5, accent: '#D97B29', desc: 'Lv.1–4 为可存工坊部件；合至 Lv.5 正式产面包甜点，Lv.6+ 兼产香脆薯条！' },
  gen_shell:  { id: 'gen_shell',  name: '珊瑚贝壳母体', category: 'generator', maxLevel: 10, activeFrom: 5, accent: '#2FA3C8', desc: 'Lv.1–4 为可存工坊部件；合至 Lv.5 产出海洋贝壳与珍珠珠宝！' },
  gen_float:  { id: 'gen_float',  name: '沙滩泳圈母体', category: 'generator', maxLevel: 10, activeFrom: 5, accent: '#FF6B8B', desc: 'Lv.1–4 为可存工坊部件；合至 Lv.5 产出夏日泳圈与海滩游乐设施！' },
  gen_orange: { id: 'gen_orange', name: '阳光橘子树', category: 'generator', maxLevel: 10, activeFrom: 6, accent: '#F59B1A', desc: 'Lv.1–5 为幼苗可存工坊；Lv.6+ 零体力自动向周围空位生长蜜橘，保留多棵收益超高！' },
  gen_seafood:{ id: 'gen_seafood',name: '深海渔港母体', category: 'generator', maxLevel: 10, activeFrom: 5, accent: '#1F7A8C', desc: 'Lv.1–4 为渔具部件；Lv.5+ 产出海产网兜与深海珍馐！' },

  // ===== 8 大食物与藏品产线 =====
  coffee:  { id: 'coffee',  name: '海风精品咖啡', category: 'product', maxLevel: 12, sourceGen: 'gen_coffee', accent: '#7B4628' },
  tea:     { id: 'tea',     name: '英式花果茶',   category: 'product', maxLevel: 7,  sourceGen: 'gen_coffee', accent: '#C65378' },
  bread:   { id: 'bread',   name: '法式烘焙甜点', category: 'product', maxLevel: 12, sourceGen: 'gen_bakery', accent: '#D98632' },
  fries:   { id: 'fries',   name: '海滨脆薯炸物', category: 'product', maxLevel: 7,  sourceGen: 'gen_bakery', accent: '#E59F1C' },
  shell:   { id: 'shell',   name: '深海贝壳珠宝', category: 'product', maxLevel: 12, sourceGen: 'gen_shell',  accent: '#289EC4' },
  float:   { id: 'float',   name: '假日海滩泳圈', category: 'product', maxLevel: 11, sourceGen: 'gen_float',  accent: '#FF6B8B' },
  orange:  { id: 'orange',  name: '阳光蜜橘甜品', category: 'product', maxLevel: 8,  sourceGen: 'gen_orange', accent: '#F28B1D' },
  seafood: { id: 'seafood', name: '现捞海鲜盛宴', category: 'product', maxLevel: 10, sourceGen: 'gen_seafood',accent: '#E05A47' },

  // ===== 6 大可合成宝箱与存钱罐（深度 3–4 级阶梯，4~8 合 1 才出传说满级大宝箱！）=====
  chest_green:  { id: 'chest_green',  name: '绿色补给宝箱', category: 'chest', maxLevel: 4, accent: '#2EAE5C', desc: '共 4 级阶梯（8 只 1 级合出 1 只传说 4 级翡翠宝库！）：5次→9次→16次→28次，越合越赚！' },
  chest_red:    { id: 'chest_red',    name: '红色珍稀宝箱', category: 'chest', maxLevel: 4, accent: '#E1455B', desc: '共 4 级阶梯（8 只 1 级合出 1 只传说 4 级帝国红库！）：6次→11次→18次→30次，高阶母体必出！' },
  chest_energy: { id: 'chest_energy', name: '蓝色体力宝箱', category: 'chest', maxLevel: 4, accent: '#239BF2', desc: '共 4 级阶梯（每日商店免费领 1 只）：4次→8次→15次→28次，4级雷神能源库爆出 300+⚡！' },
  chest_pick:   { id: 'chest_pick',   name: '母体任选宝箱', category: 'chest', maxLevel: 3, accent: '#8E54E9', desc: '共 3 级阶梯（4 只 1 级合出星冠 3 级任选箱！）：任选 Lv.1 → Lv.2 → Lv.4 高阶母体部件！' },
  piggy:        { id: 'piggy',        name: '黄金存钱罐',   category: 'chest', maxLevel: 4, accent: '#F4A922', desc: '共 4 级阶梯（经典白嫖流）：1级点4留1 → 2级点6留2 → 3级点10留3 → 4级大帝猪狂爆26次！' },
  chest_xmas:   { id: 'chest_xmas',   name: '星光圣诞礼盒', category: 'chest', maxLevel: 3, accent: '#D63858', desc: '共 3 级节庆阶梯（4 合 1 终极圣诞皇冠宝库）：必出高阶体力、母体部件与神具！' },

  // ===== 货币与神具 =====
  coin:   { id: 'coin',   name: '餐厅金币', category: 'currency', maxLevel: 5, accent: '#F2AE1C', desc: '可合成至 5 级金山（55🪙）再双击领取！' },
  gem:    { id: 'gem',    name: '璀璨钻石', category: 'currency', maxLevel: 4, accent: '#E84D8A', desc: '可合成至 4 级钻匣（22💎）再双击领取！' },
  energy: { id: 'energy', name: '海风体力', category: 'currency', maxLevel: 5, accent: '#29A8FF', desc: '可合成至 5 级星光体力瓶（+100⚡）再双击使用！' },
  tool:   { id: 'tool',   name: '神奇工具', category: 'tool',     maxLevel: 4, accent: '#9B5DE5', desc: '拖拽到目标棋子上触发奇效！' },
};

// 标准 10 级母体数值曲线（Lv.5 激活 → Lv.10 满级）
function makeStandardGenTiers(primaryChain, secondaryChain, names, emojis) {
  const specs = {
    5:  { maxCharges: 12, cooldownMs: 90000, drops: [{ id: `${primaryChain}_1`, w: 88 }, { id: `${primaryChain}_2`, w: 12 }] },
    6:  { maxCharges: 16, cooldownMs: 85000, drops: secondaryChain
          ? [{ id: `${primaryChain}_1`, w: 72 }, { id: `${primaryChain}_2`, w: 20 }, { id: `${secondaryChain}_1`, w: 8 }]
          : [{ id: `${primaryChain}_1`, w: 74 }, { id: `${primaryChain}_2`, w: 26 }] },
    7:  { maxCharges: 20, cooldownMs: 80000, drops: secondaryChain
          ? [{ id: `${primaryChain}_1`, w: 55 }, { id: `${primaryChain}_2`, w: 26 }, { id: `${primaryChain}_3`, w: 7 }, { id: `${secondaryChain}_1`, w: 12 }]
          : [{ id: `${primaryChain}_1`, w: 58 }, { id: `${primaryChain}_2`, w: 30 }, { id: `${primaryChain}_3`, w: 12 }] },
    8:  { maxCharges: 26, cooldownMs: 75000, drops: secondaryChain
          ? [{ id: `${primaryChain}_1`, w: 40 }, { id: `${primaryChain}_2`, w: 30 }, { id: `${primaryChain}_3`, w: 13 }, { id: `${secondaryChain}_1`, w: 12 }, { id: `${secondaryChain}_2`, w: 5 }]
          : [{ id: `${primaryChain}_1`, w: 44 }, { id: `${primaryChain}_2`, w: 34 }, { id: `${primaryChain}_3`, w: 16 }, { id: `${primaryChain}_4`, w: 6 }] },
    9:  { maxCharges: 34, cooldownMs: 68000, drops: secondaryChain
          ? [{ id: `${primaryChain}_2`, w: 42 }, { id: `${primaryChain}_3`, w: 28 }, { id: `${primaryChain}_4`, w: 10 }, { id: `${secondaryChain}_1`, w: 12 }, { id: `${secondaryChain}_2`, w: 8 }]
          : [{ id: `${primaryChain}_2`, w: 48 }, { id: `${primaryChain}_3`, w: 34 }, { id: `${primaryChain}_4`, w: 18 }] },
    10: { maxCharges: 45, cooldownMs: 60000, drops: secondaryChain
          ? [{ id: `${primaryChain}_2`, w: 32 }, { id: `${primaryChain}_3`, w: 34 }, { id: `${primaryChain}_4`, w: 14 }, { id: `${secondaryChain}_2`, w: 14 }, { id: `${secondaryChain}_3`, w: 6 }]
          : [{ id: `${primaryChain}_2`, w: 36 }, { id: `${primaryChain}_3`, w: 38 }, { id: `${primaryChain}_4`, w: 20 }, { id: `${primaryChain}_5`, w: 6 }] },
  };
  const out = {};
  for (let lv = 1; lv <= 10; lv++) {
    const id = `gen_${primaryChain === 'bread' ? 'bakery' : primaryChain}_${lv}`;
    const chainId = `gen_${primaryChain === 'bread' ? 'bakery' : primaryChain}`;
    const active = lv >= 5;
    out[id] = {
      id,
      chain: chainId,
      level: lv,
      name: names[lv - 1],
      emoji: emojis[lv - 1],
      icon: `assets/icons/${id}.png`,
      isGeneratorPart: !active,
      workshopAllowed: !active,
      isGenerator: active,
      energyCost: active ? 1 : 0,
      maxCharges: active ? specs[lv].maxCharges : 0,
      cooldownMs: active ? specs[lv].cooldownMs : 0,
      drops: active ? specs[lv].drops : [],
      sellValue: active ? 0 : lv * 3,
      unsellable: active,
      desc: active
        ? `消耗 1⚡ 产出${CHAINS[primaryChain].name}${secondaryChain && lv >= 6 ? `与${CHAINS[secondaryChain].name}` : ''}（每轮 ${specs[lv].maxCharges} 次，冷却 ${Math.round(specs[lv].cooldownMs / 1000)} 秒）`
        : `未激活部件（Lv.${lv}/10），可放入母体工坊省格，合成至 Lv.5 正式启用！`,
    };
  }
  return out;
}

// 阳光橘子树 10 级（Lv.1–5 幼苗部件，Lv.6–10 零体力自动生长 + 点击收获）
function makeOrangeGenTiers() {
  const names = [
    '橘子籽', '嫩芽花盆', '青叶小苗', '花苞橘树', '挂青小树',
    '初熟橘子树', '硕果黄金树', '繁花蜜橘树', '海湾百年树', '奇迹橘树王',
  ];
  const emojis = ['🌱', '🪴', '🌿', '🌼', '🌳', '🍊', '🍊', '🍊', '🍊', '👑'];
  const autoIntervals = { 6: 50000, 7: 44000, 8: 38000, 9: 32000, 10: 25000 };
  const charges = { 6: 6, 7: 8, 8: 10, 9: 13, 10: 16 };
  const cooldowns = { 6: 135000, 7: 120000, 8: 110000, 9: 100000, 10: 85000 };
  const out = {};
  for (let lv = 1; lv <= 10; lv++) {
    const id = `gen_orange_${lv}`;
    const active = lv >= 6;
    out[id] = {
      id,
      chain: 'gen_orange',
      level: lv,
      name: names[lv - 1],
      emoji: emojis[lv - 1],
      icon: `assets/icons/${id}.png`,
      isGeneratorPart: !active,
      workshopAllowed: !active,
      isGenerator: active,
      energyCost: 0,
      autoSpawn: active,
      autoSpawnMs: active ? autoIntervals[lv] : 0,
      maxCharges: active ? charges[lv] : 0,
      cooldownMs: active ? cooldowns[lv] : 0,
      drops: active
        ? (lv >= 9 ? [{ id: 'orange_1', w: 55 }, { id: 'orange_2', w: 35 }, { id: 'orange_3', w: 10 }]
          : lv >= 7 ? [{ id: 'orange_1', w: 72 }, { id: 'orange_2', w: 28 }]
          : [{ id: 'orange_1', w: 90 }, { id: 'orange_2', w: 10 }])
        : [],
      sellValue: 0,
      unsellable: active,
      desc: active
        ? `零体力消耗！每隔 ${Math.round(autoIntervals[lv] / 1000)} 秒自动向周围空位掉落蜜橘，还可免费点击采摘 ${charges[lv]} 次！`
        : `未成熟橘苗（Lv.${lv}/10），可存入母体工坊，合成至 Lv.6 开始零体力自动产橘！`,
    };
  }
  return out;
}

// 深海渔港母体 10 级（Lv.5+ 产出一次性鲜活海产网 + 直接爆海鲜！）
function makeSeafoodGenTiers() {
  const names = [
    '尼龙渔线', '浮标网兜', '竹编鱼篓', '海港蟹笼',
    '潮汐小渔船', '鲜活水产箱', '双网捕鱼架', '深海声呐舱', '远洋海鲜船', '海神丰收渔港',
  ];
  const emojis = ['🧵', '🪢', '🧺', '🪝', '⛵', '🐟', '🦞', '🚢', '🛳️', '⚓'];
  const specs = {
    5:  { maxCharges: 10, cooldownMs: 100000, drops: [{ id: 'seafood_1', w: 62 }, { id: 'seafood_net', w: 38 }] },
    6:  { maxCharges: 14, cooldownMs: 92000,  drops: [{ id: 'seafood_1', w: 48 }, { id: 'seafood_2', w: 20 }, { id: 'seafood_net', w: 32 }] },
    7:  { maxCharges: 18, cooldownMs: 85000,  drops: [{ id: 'seafood_1', w: 36 }, { id: 'seafood_2', w: 28 }, { id: 'seafood_3', w: 10 }, { id: 'seafood_net', w: 26 }] },
    8:  { maxCharges: 24, cooldownMs: 78000,  drops: [{ id: 'seafood_2', w: 40 }, { id: 'seafood_3', w: 26 }, { id: 'seafood_net', w: 34 }] },
    9:  { maxCharges: 32, cooldownMs: 70000,  drops: [{ id: 'seafood_2', w: 32 }, { id: 'seafood_3', w: 32 }, { id: 'seafood_4', w: 12 }, { id: 'seafood_net', w: 24 }] },
    10: { maxCharges: 42, cooldownMs: 62000,  drops: [{ id: 'seafood_3', w: 42 }, { id: 'seafood_4', w: 28 }, { id: 'seafood_net', w: 30 }] },
  };
  const out = {};
  for (let lv = 1; lv <= 10; lv++) {
    const id = `gen_seafood_${lv}`;
    const active = lv >= 5;
    out[id] = {
      id,
      chain: 'gen_seafood',
      level: lv,
      name: names[lv - 1],
      emoji: emojis[lv - 1],
      icon: `assets/icons/${id}.png`,
      isGeneratorPart: !active,
      workshopAllowed: !active,
      isGenerator: active,
      energyCost: active ? 1 : 0,
      maxCharges: active ? specs[lv].maxCharges : 0,
      cooldownMs: active ? specs[lv].cooldownMs : 0,
      drops: active ? specs[lv].drops : [],
      sellValue: active ? 0 : lv * 3,
      unsellable: active,
      desc: active
        ? `消耗 1⚡ 产出鲜活海鲜与「海产网兜」（网兜可连点 6 次爆海鲜后消失！）`
        : `未激活渔港部件（Lv.${lv}/10），可存工坊，合至 Lv.5 开启海鲜产线！`,
    };
  }
  return out;
}

function makeProductChain(chainId, names, emojis, baseCoin = 2) {
  const out = {};
  names.forEach((name, idx) => {
    const lv = idx + 1;
    const id = `${chainId}_${lv}`;
    const sellValue = Math.max(1, Math.round(baseCoin * Math.pow(1.9, lv - 1)));
    const bubbleGemCost = lv >= 4 ? Math.min(85, Math.round(4 + Math.pow(1.65, lv - 3) * 3)) : 0;
    out[id] = {
      id,
      chain: chainId,
      level: lv,
      name,
      emoji: emojis[idx] || emojis[0],
      icon: `assets/icons/${id}.png`,
      isProduct: true,
      sellValue,
      orderValue: Math.round(sellValue * 2.6 + lv * 8),
      bubbleGemCost,
      desc: `「${CHAINS[chainId].name}」第 ${lv}/${names.length} 级${lv === names.length ? '（满级珍品）' : '，两两合成更高级美食！'}`,
    };
  });
  return out;
}

export const ITEMS = {
  // ===== 6 大 10 级母体（60 枚）=====
  ...makeStandardGenTiers('coffee', 'tea', [
    '咖啡滤纸', '手冲滤杯', '摩卡壶身', '意式底座',
    '胶囊咖啡机', '意式浓缩机', '双头拉花机', '铜制虹吸站', '精品大师台', '皇家咖啡工坊',
  ], ['📄', '🫖', '☕', '⚙️', '☕', '☕', '☕', '☕', '👑', '🏆']),

  ...makeStandardGenTiers('bread', 'fries', [
    '面粉纸袋', '藤编餐篮', '烘焙食材筐', '推车木底盘',
    '杂货食材篮', '木质烘焙车', '法式面包柜', '石窑手工炉', '蓝带料理台', '米其林烘焙坊',
  ], ['🛍️', '🧺', '🥖', '🛒', '🧺', '🛒', '🥐', '🔥', '👨‍🍳', '🏰']),

  ...makeStandardGenTiers('shell', null, [
    '海螺碎壳', '白砂礁石', '潮汐贝石', '微光珊瑚芽',
    '海滨贝壳篮', '潮汐海石礁', '粉晶珊瑚群', '珍珠贝礁盘', '人鱼珊瑚塔', '海神珊瑚礁',
  ], ['🐚', '🪨', '🪸', '✨', '🐚', '🪸', '🪸', '🦪', '🧜‍♀️', '👑']),

  ...makeStandardGenTiers('float', null, [
    '打气筒嘴', '折叠泳圈', '沙滩玩具袋', '遮阳篷支架',
    '沙滩玩具箱', '充气泳圈篮', '火烈鸟屋', '冲浪板驿站', '热带俱乐部', '梦幻水上乐园',
  ], ['🔧', '🛟', '🎒', '⛱️', '🧰', '🛟', '🦩', '🏄', '🏝️', '🎡']),

  ...makeOrangeGenTiers(),
  ...makeSeafoodGenTiers(),

  // ===== 8 大产线（79 枚）=====
  ...makeProductChain('coffee', [
    '空白咖啡杯', '意式浓缩', '冰爽美式', '拉花拿铁', '绵密卡布', '焦糖玛奇朵',
    '摩卡雪顶', '冰滴冷萃', '瑰夏手冲壶', '金箔双人杯', '皇家咖啡塔', '星光咖啡盛宴',
  ], ['🥤', '☕', '🧊', '☕', '☕', '🧋', '🍦', '🫗', '🫖', '🥂', '🗼', '👑'], 2),

  ...makeProductChain('tea', [
    '锡兰红茶包', '伯爵热红茶', '玫瑰花果茶', '蜜桃乌龙茶', '英式描金壶', '骨瓷三层架', '皇室下午茶盒',
  ], ['🏷️', '🍵', '🌹', '🍑', '🫖', '🍰', '🎁'], 3),

  ...makeProductChain('bread', [
    '发酵面团', '黄油小餐包', '酥脆牛角包', '芝麻贝果', '总汇三明治', '法棍面包篮',
    '肉桂糖霜卷', '草莓丹麦酥', '提拉米苏', '莓果千层派', '双层花嫁蛋糕', '梦幻城堡甜塔',
  ], ['🥟', '🥖', '🥐', '🥯', '🥪', '🥖', '🍥', '🍓', '🍰', '🥧', '🎂', '🏰'], 2),

  ...makeProductChain('fries', [
    '鲜切土豆块', '黄金脆薯条', '芝士培根薯', '蒜香焗薯角', '海风汉堡餐', '黄金炸物拼盘', '豪华派对桶',
  ], ['🥔', '🍟', '🧀', '🧆', '🍔', '🍗', '🪣'], 3),

  ...makeProductChain('shell', [
    '纯白小贝壳', '黄金小扇贝', '螺旋海螺', '粉色小海星', '虹彩珍珠母', '紫晶珊瑚枝',
    '贝壳风铃', '海洋珍珠链', '人鱼音乐盒', '海洋之心胸针', '深海星光皇冠', '潮汐海神权杖',
  ], ['🐚', '🦪', '🐚', '⭐', '🦪', '🪸', '🎐', '📿', '🎵', '💎', '👑', '🔱'], 2),

  ...makeProductChain('float', [
    '儿童手臂圈', '甜甜圈泳圈', '小黄鸭浮圈', '彩虹沙滩球', '独角兽坐骑', '火烈鸟大浮床',
    '浪花冲浪板', '复古小帆船', '豪华遮阳躺椅', '海上充气城堡', '皇家派对游艇',
  ], ['🛟', '🍩', '🐤', '🏐', '🦄', '🦩', '🏄', '⛵', '⛱️', '🏰', '🛥️'], 2),

  ...makeProductChain('orange', [
    '鲜切橘瓣', '阳光大蜜橘', '鲜榨冰橙汁', '手工橘子酱', '香橙小玛芬', '焦糖橘子派', '蜜橘双层慕斯', '皇家金橘塔',
  ], ['🍊', '🍊', '🧃', '🫙', '🧁', '🥧', '🍰', '👑'], 3),

  ...makeProductChain('seafood', [
    '鲜甜小虾仁', '蒜蓉烤生蚝', '黄油煎扇贝', '蟹肉牛油果', '芝士焗龙虾', '番茄海鲜面',
    '马赛海鲜汤', '冰镇海鲜盘', '黄金帝王蟹', '潮汐至尊海宴',
  ], ['🍤', '🦪', '🐚', '🦀', '🦞', '🍝', '🍲', '🍽️', '🦀', '👑'], 3),

  // ===== 6 大深度 3–4 级可合成宝箱与存钱罐（22 枚，8合1传说满箱，绝不2合1秒满！）=====
  chest_green_1: {
    id: 'chest_green_1', chain: 'chest_green', level: 1, name: '1级绿木碎箱', emoji: '🟢',
    icon: 'assets/icons/chest_green_1.png', isChest: true, unlockMs: 20000, unlockSkipGems: 1,
    taps: 5, mergeTip: '仅5次低级产出！攒8只合到4级传说翡翠库爆28次高阶母体！',
    drops: [
      { id: 'gen_shell_1', w: 30 }, { id: 'gen_float_1', w: 26 }, { id: 'gen_orange_1', w: 14 },
      { id: 'coin_1', w: 20 }, { id: 'gem_1', w: 10 },
    ],
    desc: '1/4 级基础绿箱（5次）。强烈建议存袋攒齐继续向上合成！',
  },
  chest_green_2: {
    id: 'chest_green_2', chain: 'chest_green', level: 2, name: '2级精装绿箱', emoji: '💚',
    icon: 'assets/icons/chest_green_2.png', isChest: true, unlockMs: 60000, unlockSkipGems: 3,
    taps: 9, mergeTip: '再合2次即可进化为4级传说翡翠宝库（28次+保底Lv.3部件）！',
    drops: [
      { id: 'gen_shell_1', w: 22 }, { id: 'gen_shell_2', w: 14 },
      { id: 'gen_float_1', w: 20 }, { id: 'gen_float_2', w: 12 },
      { id: 'gen_orange_1', w: 14 }, { id: 'coin_2', w: 10 }, { id: 'gem_1', w: 8 },
    ],
    desc: '2/4 级精装绿箱（9次）。可继续两两合成 3 级华贵绿晶宝箱！',
  },
  chest_green_3: {
    id: 'chest_green_3', chain: 'chest_green', level: 3, name: '3级华贵绿晶箱', emoji: '💚',
    icon: 'assets/icons/chest_green_3.png', isChest: true, unlockMs: 180000, unlockSkipGems: 6,
    taps: 16, mergeTip: '离传说满级只差最后一步！两只合4级传说翡翠库收益再翻倍！',
    drops: [
      { id: 'gen_shell_2', w: 22 }, { id: 'gen_shell_3', w: 10 },
      { id: 'gen_float_2', w: 20 }, { id: 'gen_float_3', w: 10 },
      { id: 'gen_orange_2', w: 14 }, { id: 'gen_orange_3', w: 6 },
      { id: 'coin_2', w: 8 }, { id: 'gem_2', w: 10 },
    ],
    desc: '3/4 级高阶绿晶箱（16次），稳定掉落 Lv.2–3 贝壳/泳圈/橘苗部件与粉钻！',
  },
  chest_green_4: {
    id: 'chest_green_4', chain: 'chest_green', level: 4, name: '4级传说翡翠宝库', emoji: '👑',
    icon: 'assets/icons/chest_green_4.png', isChest: true, unlockMs: 300000, unlockSkipGems: 10,
    taps: 28,
    drops: [
      { id: 'gen_shell_2', w: 14 }, { id: 'gen_shell_3', w: 16 }, { id: 'gen_shell_4', w: 6 },
      { id: 'gen_float_2', w: 14 }, { id: 'gen_float_3', w: 14 }, { id: 'gen_float_4', w: 5 },
      { id: 'gen_orange_2', w: 10 }, { id: 'gen_orange_3', w: 8 },
      { id: 'gem_2', w: 7 }, { id: 'coin_3', w: 4 }, { id: 'tool_hourglass', w: 2 },
    ],
    desc: '传说满级 4/4 翡翠宝库（8合1成就）！狂爆 28 次 Lv.2–4 高阶母体、晶钻与沙漏！',
  },

  chest_red_1: {
    id: 'chest_red_1', chain: 'chest_red', level: 1, name: '1级红木补给盒', emoji: '🔴',
    icon: 'assets/icons/chest_red_1.png', isChest: true, unlockMs: 30000, unlockSkipGems: 2,
    taps: 6, mergeTip: '仅6次低级部件！留着合至3/4级帝国红钻库可爆Lv.3–4咖啡烘焙母体！',
    drops: [
      { id: 'gen_coffee_1', w: 30 }, { id: 'gen_bakery_1', w: 30 }, { id: 'gen_seafood_1', w: 12 },
      { id: 'coin_1', w: 16 }, { id: 'gem_1', w: 12 },
    ],
    desc: '1/4 级基础红箱（6次）。咖啡/烘焙/渔港核心部件源泉，切勿急着点开！',
  },
  chest_red_2: {
    id: 'chest_red_2', chain: 'chest_red', level: 2, name: '2级精装红漆箱', emoji: '❤️',
    icon: 'assets/icons/chest_red_2.png', isChest: true, unlockMs: 90000, unlockSkipGems: 4,
    taps: 11, mergeTip: '再向上合至3/4级，产出翻倍并解锁 Lv.3–4 核心母体部件！',
    drops: [
      { id: 'gen_coffee_1', w: 20 }, { id: 'gen_coffee_2', w: 16 },
      { id: 'gen_bakery_1', w: 20 }, { id: 'gen_bakery_2', w: 16 },
      { id: 'gen_seafood_1', w: 10 }, { id: 'coin_2', w: 10 }, { id: 'gem_1', w: 8 },
    ],
    desc: '2/4 级精装红箱（11次）。继续囤积合成 3 级红宝宝箱收益大增！',
  },
  chest_red_3: {
    id: 'chest_red_3', chain: 'chest_red', level: 3, name: '3级华贵红宝宝箱', emoji: '❤️',
    icon: 'assets/icons/chest_red_3.png', isChest: true, unlockMs: 180000, unlockSkipGems: 6,
    taps: 18, mergeTip: '再合一只即达终极 4 级帝国红钻宝库（30次狂爆+稀有剪刀）！',
    drops: [
      { id: 'gen_coffee_2', w: 22 }, { id: 'gen_coffee_3', w: 12 },
      { id: 'gen_bakery_2', w: 22 }, { id: 'gen_bakery_3', w: 12 },
      { id: 'gen_seafood_2', w: 12 }, { id: 'gem_2', w: 12 }, { id: 'coin_3', w: 8 },
    ],
    desc: '3/4 级华贵红宝宝箱（18次），高概率爆 Lv.2–3 咖啡机与烘焙母体！',
  },
  chest_red_4: {
    id: 'chest_red_4', chain: 'chest_red', level: 4, name: '4级传说帝国红库', emoji: '👑',
    icon: 'assets/icons/chest_red_4.png', isChest: true, unlockMs: 300000, unlockSkipGems: 10,
    taps: 30,
    drops: [
      { id: 'gen_coffee_2', w: 14 }, { id: 'gen_coffee_3', w: 16 }, { id: 'gen_coffee_4', w: 7 },
      { id: 'gen_bakery_2', w: 14 }, { id: 'gen_bakery_3', w: 16 }, { id: 'gen_bakery_4', w: 7 },
      { id: 'gen_seafood_2', w: 8 }, { id: 'gen_seafood_3', w: 6 },
      { id: 'gem_2', w: 6 }, { id: 'gem_3', w: 2 }, { id: 'tool_hourglass', w: 2 }, { id: 'tool_scissors', w: 2 },
    ],
    desc: '传说满级 4/4 帝国红钻宝库（8合1巅峰奖励）！狂爆 30 次高阶母体、彩钻与神具！',
  },

  chest_energy_1: {
    id: 'chest_energy_1', chain: 'chest_energy', level: 1, name: '1级简易体力盒', emoji: '⚡',
    icon: 'assets/icons/chest_energy_1.png', isChest: true, unlockMs: 0, unlockSkipGems: 0,
    taps: 4, mergeTip: '每日商城免费领！攒8只合到4级雷神能源库可爆出 300+⚡！',
    drops: [{ id: 'energy_1', w: 75 }, { id: 'energy_2', w: 25 }],
    desc: '1/4 级体力盒（4次）。建议留着每天领免费盒一路合上去！',
  },
  chest_energy_2: {
    id: 'chest_energy_2', chain: 'chest_energy', level: 2, name: '2级精致体力箱', emoji: '⚡',
    icon: 'assets/icons/chest_energy_2.png', isChest: true, unlockMs: 0, unlockSkipGems: 0,
    taps: 8, mergeTip: '继续合到3/4级可爆高阶旋风/雷霆体力瓶！',
    drops: [{ id: 'energy_1', w: 42 }, { id: 'energy_2', w: 46 }, { id: 'energy_3', w: 12 }],
    desc: '2/4 级体力箱（8次），稳定产出体力球。',
  },
  chest_energy_3: {
    id: 'chest_energy_3', chain: 'chest_energy', level: 3, name: '3级奢华大体力箱', emoji: '🔋',
    icon: 'assets/icons/chest_energy_3.png', isChest: true, unlockMs: 0, unlockSkipGems: 0,
    taps: 15, mergeTip: '两只合4级雷神超载能源库直接暴走 300+⚡！',
    drops: [{ id: 'energy_2', w: 40 }, { id: 'energy_3', w: 45 }, { id: 'energy_4', w: 15 }],
    desc: '3/4 级奢华体力箱（15次），轻松合出满级 +100⚡ 体力瓶！',
  },
  chest_energy_4: {
    id: 'chest_energy_4', chain: 'chest_energy', level: 4, name: '4级雷神能源宝库', emoji: '⚡',
    icon: 'assets/icons/chest_energy_4.png', isChest: true, unlockMs: 0, unlockSkipGems: 0,
    taps: 28,
    drops: [{ id: 'energy_2', w: 20 }, { id: 'energy_3', w: 46 }, { id: 'energy_4', w: 28 }, { id: 'gem_2', w: 6 }],
    desc: '满级 4/4 雷神超载能源宝库（8合1神箱）！狂爆 28 次高阶能量瓶与晶钻！',
  },

  chest_pick_1: {
    id: 'chest_pick_1', chain: 'chest_pick', level: 1, name: '1级母体任选盒', emoji: '🎁',
    icon: 'assets/icons/chest_pick_1.png', isPickChest: true, pickLevel: 1, pickCount: 1,
    mergeTip: '攒4只合到3级星冠任选库可直接定向领 Lv.4 高阶母体部件！',
    desc: '1/3 级任选盒：点击 3 选 1 领指定系列 Lv.1 母体部件（推荐留着合成！）。',
  },
  chest_pick_2: {
    id: 'chest_pick_2', chain: 'chest_pick', level: 2, name: '2级尊贵任选宝箱', emoji: '🎁',
    icon: 'assets/icons/chest_pick_2.png', isPickChest: true, pickLevel: 2, pickCount: 1,
    mergeTip: '两只合3级星冠任选库直跳领 Lv.4 临门一脚部件！',
    desc: '2/3 级任选宝箱：点击 3 选 1 领指定系列 Lv.2 母体部件！',
  },
  chest_pick_3: {
    id: 'chest_pick_3', chain: 'chest_pick', level: 3, name: '3级星冠殿堂任选库', emoji: '👑',
    icon: 'assets/icons/chest_pick_3.png', isPickChest: true, pickLevel: 4, pickCount: 1,
    desc: '满级 3/3 星冠任选宝库（4合1）！直接 3 选 1 任领 Lv.4 高阶母体部件！',
  },

  piggy_1: {
    id: 'piggy_1', chain: 'piggy', level: 1, name: '1级粉红小猪罐', emoji: '🐷',
    icon: 'assets/icons/piggy_1.png', isPiggy: true, taps: 5, safeMergeTaps: 4,
    mergeTip: '老鸟秘技：点 4 次留 1 次，再合 2 级（一路白嫖合到4级大帝猪）！',
    drops: [{ id: 'coin_1', w: 58 }, { id: 'coin_2', w: 30 }, { id: 'gem_1', w: 12 }],
    desc: '1/4 级小猪罐（5次）。点 4 次后保留合成 2 级可白嫖额外金币！',
  },
  piggy_2: {
    id: 'piggy_2', chain: 'piggy', level: 2, name: '2级招财金猪罐', emoji: '🐖',
    icon: 'assets/icons/piggy_2.png', isPiggy: true, taps: 8, safeMergeTaps: 6,
    mergeTip: '先点 6 次留 2 次再合 3 级皇家金猪！',
    drops: [{ id: 'coin_2', w: 50 }, { id: 'coin_3', w: 30 }, { id: 'gem_1', w: 15 }, { id: 'gem_2', w: 5 }],
    desc: '2/4 级招财猪（8次）。点 6 次留 2 次合成 3 级更赚！',
  },
  piggy_3: {
    id: 'piggy_3', chain: 'piggy', level: 3, name: '3级皇家大金猪', emoji: '👑',
    icon: 'assets/icons/piggy_3.png', isPiggy: true, taps: 13, safeMergeTaps: 10,
    mergeTip: '先点 10 次留 3 次，两只合 4 级至尊钻石大帝猪狂爆26次！',
    drops: [{ id: 'coin_2', w: 28 }, { id: 'coin_3', w: 40 }, { id: 'coin_4', w: 16 }, { id: 'gem_1', w: 8 }, { id: 'gem_2', w: 8 }],
    desc: '3/4 级皇家金猪（13次）。点 10 次后留着冲击 4 级至尊大帝猪！',
  },
  piggy_4: {
    id: 'piggy_4', chain: 'piggy', level: 4, name: '4级至尊钻石大帝猪', emoji: '👑',
    icon: 'assets/icons/piggy_4.png', isPiggy: true, taps: 26, safeMergeTaps: 0,
    drops: [{ id: 'coin_3', w: 34 }, { id: 'coin_4', w: 28 }, { id: 'coin_5', w: 8 }, { id: 'gem_2', w: 20 }, { id: 'gem_3', w: 10 }],
    desc: '满级 4/4 至尊钻石大帝猪（8合1财富巅峰）！狂点 26 次直出高阶金山与皇冠彩钻！',
  },

  chest_xmas_1: {
    id: 'chest_xmas_1', chain: 'chest_xmas', level: 1, name: '1级圣诞星光盒', emoji: '🎄',
    icon: 'assets/icons/chest_xmas_1.png', isChest: true, unlockMs: 25000, unlockSkipGems: 1,
    taps: 6, mergeTip: '攒4只合3级极光圣诞皇冠库，必出沙漏与金剪刀神具！',
    drops: [{ id: 'energy_1', w: 32 }, { id: 'coin_2', w: 26 }, { id: 'gem_1', w: 18 }, { id: 'gen_coffee_1', w: 14 }, { id: 'gen_orange_1', w: 10 }],
    desc: '1/3 级圣诞礼盒（6次）。推荐囤积升级至 3 级皇冠大礼盒！',
  },
  chest_xmas_2: {
    id: 'chest_xmas_2', chain: 'chest_xmas', level: 2, name: '2级极光雪橇礼盒', emoji: '🎅',
    icon: 'assets/icons/chest_xmas_2.png', isChest: true, unlockMs: 75000, unlockSkipGems: 3,
    taps: 13, mergeTip: '再合一只进化为3级圣诞皇冠宝库（24次狂爆+高阶神具）！',
    drops: [{ id: 'energy_2', w: 26 }, { id: 'gem_2', w: 18 }, { id: 'coin_3', w: 18 }, { id: 'gen_coffee_2', w: 16 }, { id: 'gen_bakery_2', w: 14 }, { id: 'gen_orange_2', w: 8 }],
    desc: '2/3 级圣诞雪橇礼盒（13次），产高阶体力、母体与粉钻！',
  },
  chest_xmas_3: {
    id: 'chest_xmas_3', chain: 'chest_xmas', level: 3, name: '3级圣诞皇冠宝库', emoji: '👑',
    icon: 'assets/icons/chest_xmas_3.png', isChest: true, unlockMs: 180000, unlockSkipGems: 6,
    taps: 24,
    drops: [
      { id: 'energy_3', w: 24 }, { id: 'gem_2', w: 20 }, { id: 'coin_3', w: 16 },
      { id: 'gen_coffee_3', w: 12 }, { id: 'gen_bakery_3', w: 12 }, { id: 'gen_orange_3', w: 8 },
      { id: 'tool_hourglass', w: 4 }, { id: 'tool_scissors', w: 3 }, { id: 'tool_rainbow', w: 1 },
    ],
    desc: '满级 3/3 圣诞皇冠宝库（4合1）！24次产出含时间沙漏、金剪刀与彩虹宝石！',
  },

  // ===== 一次性耗尽型小母体：鲜活海产网 =====
  seafood_net: {
    id: 'seafood_net', chain: 'tool', level: 4, name: '鲜活海产网兜', emoji: '🕸️',
    icon: 'assets/icons/seafood_net.png', isDepletingGen: true, energyCost: 1, taps: 6,
    drops: [{ id: 'seafood_1', w: 58 }, { id: 'seafood_2', w: 32 }, { id: 'seafood_3', w: 10 }],
    sellValue: 5,
    desc: '渔港母体专属掉落！无需冷却，消耗 1⚡ 连点 6 次爆出海鲜佳肴后自动收网消失！',
  },

  // ===== 可合成货币资源链（14 枚）=====
  coin_1: { id: 'coin_1', chain: 'coin', level: 1, name: '1枚铜金币', emoji: '🪙', icon: 'assets/icons/coin_1.png', isCurrency: true, currencyType: 'coins', currencyAmount: 1, desc: '双击领 1🪙，推荐合到 5 级金山再领（55🪙）！' },
  coin_2: { id: 'coin_2', chain: 'coin', level: 2, name: '一摞金币', emoji: '🪙', icon: 'assets/icons/coin_2.png', isCurrency: true, currencyType: 'coins', currencyAmount: 3, desc: '双击领 3🪙，继续合成更划算！' },
  coin_3: { id: 'coin_3', chain: 'coin', level: 3, name: '绒布钱袋', emoji: '💰', icon: 'assets/icons/coin_3.png', isCurrency: true, currencyType: 'coins', currencyAmount: 8, desc: '双击领 8🪙，合成 5 级暴赚！' },
  coin_4: { id: 'coin_4', chain: 'coin', level: 4, name: '沉甸钱箱', emoji: '💰', icon: 'assets/icons/coin_4.png', isCurrency: true, currencyType: 'coins', currencyAmount: 20, desc: '双击领 20🪙，再合一次满级！' },
  coin_5: { id: 'coin_5', chain: 'coin', level: 5, name: '满级皇家金山', emoji: '👑', icon: 'assets/icons/coin_5.png', isCurrency: true, currencyType: 'coins', currencyAmount: 55, desc: '满级金山！双击直接入账 +55🪙！' },

  gem_1: { id: 'gem_1', chain: 'gem', level: 1, name: '粉钻原石', emoji: '💎', icon: 'assets/icons/gem_1.png', isCurrency: true, currencyType: 'gems', currencyAmount: 1, desc: '双击领 1💎，强烈建议合至 4 级钻匣（22💎）！' },
  gem_2: { id: 'gem_2', chain: 'gem', level: 2, name: '切面晶钻', emoji: '💎', icon: 'assets/icons/gem_2.png', isCurrency: true, currencyType: 'gems', currencyAmount: 3, desc: '双击领 3💎，继续合成更值！' },
  gem_3: { id: 'gem_3', chain: 'gem', level: 3, name: '皇冠彩钻', emoji: '💎', icon: 'assets/icons/gem_3.png', isCurrency: true, currencyType: 'gems', currencyAmount: 8, desc: '双击领 8💎，再合一次满级！' },
  gem_4: { id: 'gem_4', chain: 'gem', level: 4, name: '满级璀璨钻匣', emoji: '💍', icon: 'assets/icons/gem_4.png', isCurrency: true, currencyType: 'gems', currencyAmount: 22, desc: '满级钻匣！双击直接入账 +22💎！' },

  energy_1: { id: 'energy_1', chain: 'energy', level: 1, name: '微光体力滴', emoji: '⚡', icon: 'assets/icons/energy_1.png', isCurrency: true, currencyType: 'energy', currencyAmount: 2, desc: '双击 +2⚡，强烈建议合到 5 级满瓶（+100⚡）！' },
  energy_2: { id: 'energy_2', chain: 'energy', level: 2, name: '蓝色体力球', emoji: '⚡', icon: 'assets/icons/energy_2.png', isCurrency: true, currencyType: 'energy', currencyAmount: 6, desc: '双击 +6⚡，继续合成暴增！' },
  energy_3: { id: 'energy_3', chain: 'energy', level: 3, name: '旋风体力瓶', emoji: '⚡', icon: 'assets/icons/energy_3.png', isCurrency: true, currencyType: 'energy', currencyAmount: 15, desc: '双击 +15⚡，合成 5 级最划算！' },
  energy_4: { id: 'energy_4', chain: 'energy', level: 4, name: '雷霆体力罐', emoji: '⚡', icon: 'assets/icons/energy_4.png', isCurrency: true, currencyType: 'energy', currencyAmount: 40, desc: '双击 +40⚡，再合一次变 +100⚡！' },
  energy_5: { id: 'energy_5', chain: 'energy', level: 5, name: '满级星光体力瓶', emoji: '🔋', icon: 'assets/icons/energy_5.png', isCurrency: true, currencyType: 'energy', currencyAmount: 100, desc: '满级终极体力瓶！双击立刻狂飙 +100⚡（可突破上限）！' },

  // ===== 3 大战略神具 =====
  tool_scissors: {
    id: 'tool_scissors', chain: 'tool', level: 1, name: '黄金拆分剪刀', emoji: '✂️',
    icon: 'assets/icons/tool_scissors.png', isTool: 'scissors', unsellable: true,
    desc: '拖到任意 Lv.2+ 棋子或母体上将其一分为二！拆分高阶母体还可立刻重置冷却！',
  },
  tool_rainbow: {
    id: 'tool_rainbow', chain: 'tool', level: 2, name: '万能彩虹宝石', emoji: '🌈',
    icon: 'assets/icons/tool_rainbow.png', isTool: 'rainbow', unsellable: true,
    desc: '拖到任意未满级食物或藏品上，直接无条件升 1 级（高阶订单救星）！',
  },
  tool_hourglass: {
    id: 'tool_hourglass', chain: 'tool', level: 3, name: '时光加速沙漏', emoji: '⏳',
    icon: 'assets/icons/tool_hourglass.png', isTool: 'hourglass', unsellable: true,
    desc: '拖到任意冷却中的母体或解封中的宝箱上，瞬间清零全部倒计时！',
  },
};

export function getNextLevelItemId(itemId) {
  const item = ITEMS[itemId];
  if (!item) return null;
  const chain = CHAINS[item.chain];
  if (!chain || item.level >= chain.maxLevel) return null;
  if (item.chain === 'tool') return null;
  const nextId = `${item.chain}_${item.level + 1}`;
  return ITEMS[nextId] ? nextId : null;
}

export function getPrevLevelItemId(itemId) {
  const item = ITEMS[itemId];
  if (!item || item.level <= 1 || item.chain === 'tool') return null;
  const prevId = `${item.chain}_${item.level - 1}`;
  return ITEMS[prevId] ? prevId : null;
}

export function getChainItems(chainId) {
  const chain = CHAINS[chainId];
  if (!chain) return [];
  if (chainId === 'tool') {
    return ['tool_scissors', 'tool_rainbow', 'tool_hourglass', 'seafood_net'].map(id => ITEMS[id]);
  }
  const list = [];
  for (let lv = 1; lv <= chain.maxLevel; lv++) {
    const it = ITEMS[`${chainId}_${lv}`];
    if (it) list.push(it);
  }
  return list;
}

export function rollWeightedDrop(drops) {
  const total = drops.reduce((s, d) => s + d.w, 0);
  let r = Math.random() * total;
  for (const d of drops) {
    r -= d.w;
    if (r <= 0) return d.id;
  }
  return drops[drops.length - 1].id;
}
