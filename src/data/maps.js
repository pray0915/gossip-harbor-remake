/**
 * 《海风浪漫餐厅 · 重制典藏版》一级世界大地图 & 二级可缩放分层实景地图数据
 * - 一级地图（海湾全景世界大地图）：5 大物理相连海滨区域，实时呈现翻新进度环、迷雾锁定态与缩放跳转
 * - 二级地图（区域 2.5D 宽幅全景实景）：支持拖拽平移、双指/按钮缩放、按部位局部揭幕翻新、三选一实景预览
 */

export const STYLES_META = {
  blue: { id: 'blue', name: '蔚蓝圣托里尼', tag: '清新海风', color: '#2CA5E0', emoji: '🌊' },
  rose: { id: 'rose', name: '浪漫巴黎玫瑰', tag: '梦幻少女', color: '#F06C9B', emoji: '🌹' },
  gold: { id: 'gold', name: '鎏金落日庄园', tag: '奢华典雅', color: '#E69F24', emoji: '✨' },
};

export const WORLD_MAP_IMAGE = 'assets/maps/world_map.jpg';

export const AREAS = [
  {
    id: 'area_1',
    index: 1,
    name: '海风主餐厅',
    subtitle: 'Day 1–3 · 重建海滨老店',
    worldPos: { x: 17, y: 69 },
    unlockMinRenovated: 0,
    ruinedImage: 'assets/maps/area1_ruined.jpg',
    renovatedImages: {
      blue: 'assets/maps/area1_style_blue.jpg',
      rose: 'assets/maps/area1_style_rose.jpg',
      gold: 'assets/maps/area1_style_gold.jpg',
    },
    npcs: [
      { id: 'suwan',   x: 34, y: 58, line: '欢迎回到海风餐厅！点一下发光锤子开始翻新吧～' },
      { id: 'naigai',  x: 47, y: 79, line: '喵呜～吧台缝里好像藏着旧菜单残页！' },
      { id: 'chenzhou',x: 74, y: 65, line: '结构我都测绘好了，三套设计稿随时看效果！' },
    ],
    spots: [
      {
        id: 'a1_entrance', name: '海滨拱门廊', day: 1, cost: 35,
        pin: { x: 15, y: 55 }, mask: { cx: 14, cy: 52, rx: 19, ry: 34 },
        reward: { xp: 20, item: 'chest_red_1' },
        storyId: 's_a1_1',
        choices: [
          { style: 'blue', label: '蓝木三角梅拱门' },
          { style: 'rose', label: '玫瑰铁艺法式门' },
          { style: 'gold', label: '象牙金饰迎宾门' },
        ],
      },
      {
        id: 'a1_bar', name: '海景咖啡吧台', day: 1, cost: 65,
        pin: { x: 35, y: 47 }, mask: { cx: 34, cy: 46, rx: 21, ry: 27 },
        reward: { xp: 30, item: 'chest_green_1' },
        storyId: 's_a1_2',
        choices: [
          { style: 'blue', label: '圣托里尼马赛克吧' },
          { style: 'rose', label: '粉晶大理石甜点吧' },
          { style: 'gold', label: '鎏金爵士香槟吧' },
        ],
      },
      {
        id: 'a1_floor', name: '餐厅主厅地板与餐桌', day: 2, cost: 95,
        pin: { x: 48, y: 70 }, mask: { cx: 48, cy: 70, rx: 26, ry: 24 },
        reward: { xp: 40, item: 'chest_red_1' },
        storyId: 's_a1_3',
        choices: [
          { style: 'blue', label: '蓝白花砖海风席' },
          { style: 'rose', label: '人字拼花玫瑰席' },
          { style: 'gold', label: '暖玉石纹烛光席' },
        ],
      },
      {
        id: 'a1_chandelier', name: '穹顶水晶吊灯', day: 2, cost: 130,
        pin: { x: 54, y: 27 }, mask: { cx: 52, cy: 26, rx: 18, ry: 20 },
        reward: { xp: 45, item: 'chest_energy_1' },
        storyId: 's_a1_4',
        choices: [
          { style: 'blue', label: '海蓝滴晶吊灯' },
          { style: 'rose', label: '樱粉花语水晶灯' },
          { style: 'gold', label: '皇家流金大吊灯' },
        ],
      },
      {
        id: 'a1_windows', name: '三拱海景落地窗', day: 3, cost: 165,
        pin: { x: 67, y: 38 }, mask: { cx: 66, cy: 36, rx: 20, ry: 26 },
        reward: { xp: 55, item: 'chest_green_1' },
        storyId: 's_a1_5',
        choices: [
          { style: 'blue', label: '晴空轻纱海景窗' },
          { style: 'rose', label: '粉绒星灯拱形窗' },
          { style: 'gold', label: '落日丝绸落地窗' },
        ],
      },
      {
        id: 'a1_patio', name: '临海阳光小露台', day: 3, cost: 210,
        pin: { x: 83, y: 66 }, mask: { cx: 84, cy: 64, rx: 22, ry: 30 },
        reward: { xp: 75, item: 'chest_pick_1' },
        storyId: 's_a1_6',
        choices: [
          { style: 'blue', label: '白栏柠檬观海台' },
          { style: 'rose', label: '绣球阳伞花露台' },
          { style: 'gold', label: '奢华海景日光浴台' },
        ],
      },
    ],
  },

  {
    id: 'area_2',
    index: 2,
    name: '落日悬崖露台',
    subtitle: 'Day 4–6 · 喷泉广场与酒廊',
    worldPos: { x: 35, y: 44 },
    unlockMinRenovated: 4,
    ruinedImage: 'assets/maps/area2_ruined.jpg',
    renovatedImages: {
      blue: 'assets/maps/area2_renovated.jpg',
      rose: 'assets/maps/area2_renovated.jpg',
      gold: 'assets/maps/area2_renovated.jpg',
    },
    styleFilters: {
      blue: 'none',
      rose: 'hue-rotate(-14deg) saturate(1.08)',
      gold: 'sepia(0.16) saturate(1.18) brightness(1.03)',
    },
    npcs: [
      { id: 'xiaotang', x: 32, y: 66, line: '这里的落日海景绝了！修好喷泉我立刻拍 vlog！' },
      { id: 'buding',   x: 56, y: 74, line: '汪汪！栏杆下面吹来甜甜的烤面包香～' },
    ],
    spots: [
      {
        id: 'a2_arch', name: '悬崖鲜花石拱门', day: 4, cost: 240,
        pin: { x: 14, y: 52 }, mask: { cx: 14, cy: 52, rx: 19, ry: 34 },
        reward: { xp: 65, item: 'chest_red_1' }, storyId: 's_a2_1',
        choices: [
          { style: 'blue', label: '蓝白拱廊花架' },
          { style: 'rose', label: '三角梅石拱门' },
          { style: 'gold', label: '暖灯古典拱门' },
        ],
      },
      {
        id: 'a2_fountain', name: '海湾大理石喷泉', day: 4, cost: 290,
        pin: { x: 32, y: 58 }, mask: { cx: 32, cy: 58, rx: 20, ry: 26 },
        reward: { xp: 75, item: 'chest_green_1' }, storyId: 's_a2_2',
        choices: [
          { style: 'blue', label: '碧水马赛克喷泉' },
          { style: 'rose', label: '粉玉花瓣许愿池' },
          { style: 'gold', label: '鎏金海神双层泉' },
        ],
      },
      {
        id: 'a2_pergola', name: '落日条纹遮阳廊', day: 5, cost: 340,
        pin: { x: 52, y: 42 }, mask: { cx: 52, cy: 44, rx: 22, ry: 28 },
        reward: { xp: 85, item: 'chest_red_1' }, storyId: 's_a2_3',
        choices: [
          { style: 'blue', label: '天蓝条纹海风棚' },
          { style: 'rose', label: '珊瑚粉日落花棚' },
          { style: 'gold', label: '香槟金星光凉棚' },
        ],
      },
      {
        id: 'a2_kiosk', name: '海滨调酒意冰亭', day: 5, cost: 390,
        pin: { x: 71, y: 48 }, mask: { cx: 70, cy: 48, rx: 19, ry: 26 },
        reward: { xp: 95, item: 'piggy_1' }, storyId: 's_a2_4',
        choices: [
          { style: 'blue', label: '海盐特饮冷饮亭' },
          { style: 'rose', label: '蜜桃气泡甜品亭' },
          { style: 'gold', label: '落日鸡尾酒亭' },
        ],
      },
      {
        id: 'a2_dining', name: '悬崖烛光露台席', day: 6, cost: 450,
        pin: { x: 54, y: 74 }, mask: { cx: 54, cy: 74, rx: 25, ry: 22 },
        reward: { xp: 105, item: 'chest_green_1' }, storyId: 's_a2_5',
        choices: [
          { style: 'blue', label: '海洋藤编观景座' },
          { style: 'rose', label: '玫瑰绸带约会座' },
          { style: 'gold', label: '金烛星空露台座' },
        ],
      },
      {
        id: 'a2_railing', name: '星灯悬崖观海栏', day: 6, cost: 520,
        pin: { x: 86, y: 62 }, mask: { cx: 86, cy: 60, rx: 20, ry: 32 },
        reward: { xp: 120, item: 'chest_pick_1' }, storyId: 's_a2_6',
        choices: [
          { style: 'blue', label: '白石灯串观景栏' },
          { style: 'rose', label: '夹竹桃繁花石栏' },
          { style: 'gold', label: '黄金落日星光栏' },
        ],
      },
    ],
  },

  {
    id: 'area_3',
    index: 3,
    name: '玻璃花房橘园',
    subtitle: 'Day 7–9 · 维多利亚秘境',
    worldPos: { x: 56, y: 23 },
    unlockMinRenovated: 10,
    ruinedImage: 'assets/maps/area3_ruined.jpg',
    renovatedImages: {
      blue: 'assets/maps/area3_renovated.jpg',
      rose: 'assets/maps/area3_renovated.jpg',
      gold: 'assets/maps/area3_renovated.jpg',
    },
    styleFilters: {
      blue: 'none',
      rose: 'hue-rotate(-10deg) saturate(1.1)',
      gold: 'sepia(0.14) saturate(1.15)',
    },
    npcs: [
      { id: 'grandma', x: 22, y: 64, line: '这片橘子园是我年轻时种下的，记得多留几棵橘子树哦！' },
      { id: 'naigai',  x: 68, y: 68, line: '咪～花房玻璃里晒太阳最舒服啦！' },
    ],
    spots: [
      {
        id: 'a3_gate', name: '茉莉白栅花园门', day: 7, cost: 560,
        pin: { x: 14, y: 58 }, mask: { cx: 14, cy: 56, rx: 20, ry: 32 },
        reward: { xp: 110, item: 'chest_green_1' }, storyId: 's_a3_1',
        choices: [{ style: 'blue', label: '洁白茉莉花门' }, { style: 'rose', label: '粉蔷薇拱门' }, { style: 'gold', label: '香橙花环木门' }],
      },
      {
        id: 'a3_dome', name: '水晶玻璃穹顶花房', day: 7, cost: 640,
        pin: { x: 44, y: 36 }, mask: { cx: 44, cy: 36, rx: 25, ry: 28 },
        reward: { xp: 125, item: 'chest_red_1' }, storyId: 's_a3_2',
        choices: [{ style: 'blue', label: '维多利亚水晶穹顶' }, { style: 'rose', label: '玫瑰兰花温房' }, { style: 'gold', label: '金箔阳光花穹' }],
      },
      {
        id: 'a3_interior', name: '花房下午茶雅座', day: 8, cost: 720,
        pin: { x: 46, y: 66 }, mask: { cx: 46, cy: 66, rx: 22, ry: 24 },
        reward: { xp: 135, item: 'chest_energy_2' }, storyId: 's_a3_3',
        choices: [{ style: 'blue', label: '清茶白瓷花座' }, { style: 'rose', label: '英式玫瑰茶席' }, { style: 'gold', label: '贵族金边茶亭' }],
      },
      {
        id: 'a3_orchard', name: '阳光阶梯蜜橘林', day: 8, cost: 810,
        pin: { x: 70, y: 52 }, mask: { cx: 70, cy: 52, rx: 22, ry: 28 },
        reward: { xp: 145, item: 'gen_orange_4' }, storyId: 's_a3_4',
        choices: [{ style: 'blue', label: '海风薰衣草橘园' }, { style: 'rose', label: '繁花丰收蜜橘林' }, { style: 'gold', label: '黄金阳光橘梯田' }],
      },
      {
        id: 'a3_path', name: '薰衣草卵石花径', day: 9, cost: 900,
        pin: { x: 64, y: 78 }, mask: { cx: 64, cy: 76, rx: 24, ry: 20 },
        reward: { xp: 155, item: 'chest_red_1' }, storyId: 's_a3_5',
        choices: [{ style: 'blue', label: '海石花圃步道' }, { style: 'rose', label: '紫韵薰衣草小径' }, { style: 'gold', label: '暖灯碎金石径' }],
      },
      {
        id: 'a3_gazebo', name: '临海纱幔茶憩亭', day: 9, cost: 1020,
        pin: { x: 88, y: 54 }, mask: { cx: 88, cy: 54, rx: 20, ry: 32 },
        reward: { xp: 180, item: 'chest_pick_2' }, storyId: 's_a3_6',
        choices: [{ style: 'blue', label: '蔚蓝轻纱茶亭' }, { style: 'rose', label: '樱粉绸缎凉亭' }, { style: 'gold', label: '落日金顶海亭' }],
      },
    ],
  },

  {
    id: 'area_4',
    index: 4,
    name: '星光游艇灯塔',
    subtitle: 'Day 10–12 · 深海码头派对',
    worldPos: { x: 72, y: 71 },
    unlockMinRenovated: 16,
    ruinedImage: 'assets/maps/area4_ruined.jpg',
    renovatedImages: {
      blue: 'assets/maps/area4_renovated.jpg',
      rose: 'assets/maps/area4_renovated.jpg',
      gold: 'assets/maps/area4_renovated.jpg',
    },
    styleFilters: {
      blue: 'none',
      rose: 'hue-rotate(-12deg) saturate(1.08)',
      gold: 'sepia(0.15) saturate(1.16)',
    },
    npcs: [
      { id: 'ahai',     x: 22, y: 58, line: '哈哈哈！码头修好后，每天都有最新鲜的帝王蟹送进后厨！' },
      { id: 'mingxuan', x: 56, y: 66, line: '这片游艇灯塔的夜景，值得给海风餐厅评上五星！' },
    ],
    spots: [
      {
        id: 'a4_pier', name: '雪松木栈游艇码头', day: 10, cost: 1100,
        pin: { x: 18, y: 62 }, mask: { cx: 18, cy: 62, rx: 22, ry: 32 },
        reward: { xp: 170, item: 'chest_red_1' }, storyId: 's_a4_1',
        choices: [{ style: 'blue', label: '海蓝灯柱栈道' }, { style: 'rose', label: '浪漫花灯木码头' }, { style: 'gold', label: '奢华雪松游艇泊位' }],
      },
      {
        id: 'a4_yachts', name: '白帆星光游艇队', day: 10, cost: 1220,
        pin: { x: 34, y: 42 }, mask: { cx: 34, cy: 44, rx: 22, ry: 26 },
        reward: { xp: 185, item: 'chest_green_1' }, storyId: 's_a4_2',
        choices: [{ style: 'blue', label: '碧海双桅白帆' }, { style: 'rose', label: '粉霞观光帆船' }, { style: 'gold', label: '黄金派对游艇' }],
      },
      {
        id: 'a4_cabana', name: '海滩茅草调酒棚', day: 11, cost: 1350,
        pin: { x: 54, y: 48 }, mask: { cx: 54, cy: 48, rx: 22, ry: 28 },
        reward: { xp: 200, item: 'piggy_2' }, storyId: 's_a4_3',
        choices: [{ style: 'blue', label: '蓝调热带酒吧' }, { style: 'rose', label: '珊瑚海滩鸡尾酒屋' }, { style: 'gold', label: '星灯度假酒廊' }],
      },
      {
        id: 'a4_lounge', name: '白沙海风躺椅区', day: 11, cost: 1480,
        pin: { x: 56, y: 74 }, mask: { cx: 56, cy: 74, rx: 24, ry: 22 },
        reward: { xp: 215, item: 'chest_energy_2' }, storyId: 's_a4_4',
        choices: [{ style: 'blue', label: '海风阳伞躺椅' }, { style: 'rose', label: '马卡龙沙滩座' }, { style: 'gold', label: '奶油奢享日光床' }],
      },
      {
        id: 'a4_cliff', name: '灯塔海岸繁花石阶', day: 12, cost: 1620,
        pin: { x: 78, y: 70 }, mask: { cx: 78, cy: 70, rx: 22, ry: 26 },
        reward: { xp: 230, item: 'chest_red_2' }, storyId: 's_a4_5',
        choices: [{ style: 'blue', label: '海菊观景石阶' }, { style: 'rose', label: '蔷薇悬崖花道' }, { style: 'gold', label: '暖灯礁石步梯' }],
      },
      {
        id: 'a4_lighthouse', name: '百年红白海岸灯塔', day: 12, cost: 1800,
        pin: { x: 84, y: 34 }, mask: { cx: 84, cy: 36, rx: 22, ry: 34 },
        reward: { xp: 280, item: 'tool_rainbow' }, storyId: 's_a4_6',
        choices: [{ style: 'blue', label: '蔚蓝星辉灯塔' }, { style: 'rose', label: '暮霞浪漫灯塔' }, { style: 'gold', label: '奇迹金光导航塔' }],
      },
    ],
  },

  {
    id: 'area_5',
    index: 5,
    name: '圣诞星光雪屋',
    subtitle: '🎄 圣诞雪夜特别章',
    worldPos: { x: 86, y: 25 },
    unlockMinRenovated: 2,
    isSeasonal: true,
    ruinedImage: 'assets/maps/area5_ruined.jpg',
    renovatedImages: {
      blue: 'assets/maps/area5_renovated.jpg',
      rose: 'assets/maps/area5_renovated.jpg',
      gold: 'assets/maps/area5_renovated.jpg',
    },
    styleFilters: {
      blue: 'none',
      rose: 'hue-rotate(-8deg) saturate(1.12)',
      gold: 'sepia(0.12) saturate(1.16) brightness(1.04)',
    },
    npcs: [
      { id: 'marco',  x: 42, y: 66, line: '圣诞快乐！快把壁炉和巨型圣诞树装扮起来开冬日盛宴吧！' },
      { id: 'buding', x: 76, y: 68, line: '汪呜～雪屋广场的热可可和姜饼屋好香呀！' },
    ],
    spots: [
      {
        id: 'a5_porch', name: '雪松花环迎宾廊', day: 13, cost: 120,
        pin: { x: 16, y: 56 }, mask: { cx: 16, cy: 56, rx: 20, ry: 34 },
        reward: { xp: 50, item: 'chest_xmas_1' }, storyId: 's_a5_1',
        choices: [{ style: 'blue', label: '冰晶雪松花环' }, { style: 'rose', label: '红丝绒圣诞门廊' }, { style: 'gold', label: '暖金礼盒松枝廊' }],
      },
      {
        id: 'a5_fireplace', name: '暖心红砖圣诞壁炉', day: 13, cost: 180,
        pin: { x: 36, y: 42 }, mask: { cx: 36, cy: 42, rx: 20, ry: 26 },
        reward: { xp: 65, item: 'chest_xmas_1' }, storyId: 's_a5_2',
        choices: [{ style: 'blue', label: '极光松果石壁炉' }, { style: 'rose', label: '红袜花环暖壁炉' }, { style: 'gold', label: '鎏金星火大壁炉' }],
      },
      {
        id: 'a5_tree', name: '星顶巨型圣诞树', day: 14, cost: 260,
        pin: { x: 52, y: 40 }, mask: { cx: 52, cy: 40, rx: 22, ry: 32 },
        reward: { xp: 85, item: 'chest_red_1' }, storyId: 's_a5_3',
        choices: [{ style: 'blue', label: '冰蓝星辰圣诞树' }, { style: 'rose', label: '甜心粉金圣诞树' }, { style: 'gold', label: '皇家流光星顶树' }],
      },
      {
        id: 'a5_feast', name: '烛光火鸡圣诞长桌', day: 14, cost: 340,
        pin: { x: 48, y: 72 }, mask: { cx: 48, cy: 72, rx: 24, ry: 22 },
        reward: { xp: 100, item: 'chest_xmas_1' }, storyId: 's_a5_4',
        choices: [{ style: 'blue', label: '冬雪银器盛宴桌' }, { style: 'rose', label: '浆果丝带甜品桌' }, { style: 'gold', label: '鎏金圣诞晚宴桌' }],
      },
      {
        id: 'a5_stall', name: '海湾姜饼可可市集', day: 15, cost: 420,
        pin: { x: 78, y: 50 }, mask: { cx: 78, cy: 50, rx: 22, ry: 28 },
        reward: { xp: 120, item: 'chest_green_1' }, storyId: 's_a5_5',
        choices: [{ style: 'blue', label: '极光热红酒木摊' }, { style: 'rose', label: '甜蜜姜饼可可屋' }, { style: 'gold', label: '星光圣诞糖果坊' }],
      },
      {
        id: 'a5_plaza', name: '冰雕喷泉星灯广场', day: 15, cost: 520,
        pin: { x: 84, y: 74 }, mask: { cx: 84, cy: 72, rx: 24, ry: 26 },
        reward: { xp: 160, item: 'chest_xmas_2' }, storyId: 's_a5_6',
        choices: [{ style: 'blue', label: '水晶冰雕极光广场' }, { style: 'rose', label: '玫瑰灯海冬日广场' }, { style: 'gold', label: '奇迹跨年烟火广场' }],
      },
    ],
  },
];

export function getAreaById(areaId) {
  return AREAS.find(a => a.id === areaId) || AREAS[0];
}

export function getSpotById(spotId) {
  for (const area of AREAS) {
    const spot = area.spots.find(s => s.id === spotId);
    if (spot) return { area, spot };
  }
  return null;
}

export function getTotalSpotsCount() {
  return AREAS.reduce((s, a) => s + a.spots.length, 0);
}
