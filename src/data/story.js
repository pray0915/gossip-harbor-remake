/**
 * 《海风浪漫餐厅 · 重制典藏版》角色、顾客订单头像、悬疑浪漫剧情与兑换码
 */

export const CHARACTERS = {
  suwan:    { id: 'suwan',    name: '苏晚',   role: '餐厅主理人',   portrait: 'assets/portraits/char_suwan.png',    color: '#2EA87E' },
  chenzhou: { id: 'chenzhou', name: '陆沉舟', role: '海湾建筑师',   portrait: 'assets/portraits/char_chenzhou.png', color: '#2F88C7' },
  xiaotang: { id: 'xiaotang', name: '林小糖', role: '闺蜜探店博主', portrait: 'assets/portraits/char_xiaotang.png', color: '#EE6890' },
  mingxuan: { id: 'mingxuan', name: '顾明轩', role: '神秘美食家',   portrait: 'assets/portraits/char_mingxuan.png', color: '#6E5CC4' },
  ahai:     { id: 'ahai',     name: '阿海船长',role: '潮汐湾老船长', portrait: 'assets/portraits/char_ahai.png',     color: '#2A879C' },
  marco:    { id: 'marco',    name: '马可大厨',role: '意式甜点大师', portrait: 'assets/portraits/char_marco.png',    color: '#D97B29' },
  grandma:  { id: 'grandma',  name: '玫瑰奶奶',role: '橘园老园主',   portrait: 'assets/portraits/char_grandma.png',  color: '#A563B5' },
  naigai:   { id: 'naigai',   name: '奶盖',   role: '布偶小侦探',   portrait: 'assets/portraits/pet_naigai.png',    color: '#5BA9E1' },
  buding:   { id: 'buding',   name: '布丁',   role: '元气小柯基',   portrait: 'assets/portraits/pet_buding.png',    color: '#E69132' },
};

export const ORDER_CUSTOMERS = ['chenzhou', 'xiaotang', 'mingxuan', 'ahai', 'marco', 'grandma'];

export const CUSTOMER_QUIPS = {
  chenzhou: ['画完图纸正好来杯提神～', '今天的阳光真适合露台咖啡！', '有劳苏主厨啦～'],
  xiaotang: ['姐妹快端上来，我要拍大片！', '这款甜品我能炫两大份！', '粉丝全在催我打卡啦～'],
  mingxuan: ['让我检验一下今天的水准。', '听说你的手艺又精进了？', '配得上五星好评的滋味。'],
  ahai:     ['刚出海回来，肚子饿扁啦！', '哈哈哈，来点硬菜解解馋！', '海风配美食最痛快！'],
  marco:    ['Mamma Mia！好香的烘焙味！', '来份招牌，我也偷师学学！', '火候拿捏得太棒了！'],
  grandma:  ['孩子辛苦了，慢慢做不急～', '橘子成熟了，配茶刚刚好。', '还是老店的味道最暖心。'],
};

export const DAILY_TASKS_TEMPLATE = [
  { id: 'dt_merge',   title: '完成 20 次合成',    metric: 'merges',    target: 20,  pts: 25, rewardCoins: 35 },
  { id: 'dt_orders',  title: '交付 3 份顾客订单', metric: 'orders',    target: 3,   pts: 30, rewardCoins: 50 },
  { id: 'dt_energy',  title: '消耗 40 点体力',    metric: 'energy',    target: 40,  pts: 25, rewardGems: 6 },
  { id: 'dt_renovate',title: '完成 1 次餐厅装修', metric: 'renovates', target: 1,   pts: 20, rewardEnergy: 25 },
];

export const ALBUM_MILESTONES = [
  { count: 25,  rewardItem: 'chest_green_1', label: '25图鉴 · 绿木宝箱' },
  { count: 45,  rewardItem: 'chest_red_1',   label: '45图鉴 · 红木宝箱' },
  { count: 70,  rewardItem: 'chest_pick_1',  label: '70图鉴 · 母体任选盒' },
  { count: 100, rewardItem: 'chest_red_2',   label: '100图鉴 · 2级精装红箱' },
  { count: 135, rewardItem: 'chest_green_2', label: '135图鉴 · 2级精装绿箱' },
  { count: 165, rewardItem: 'chest_pick_2',  label: '165图鉴 · 2级尊贵任选箱' },
];

export const PET_EPISODES = [
  { id: 'pe1', pet: 'naigai', needAff: 1, title: '第1幕 · 吧台下的焦痕纸条', text: '奶盖用小爪子从老吧台底扒出半张被火烤焦的进货单，落款居然写着“12号码头冷库”……' },
  { id: 'pe2', pet: 'buding', needAff: 2, title: '第2幕 · 悬崖喷泉的黄铜扣', text: '布丁在悬崖喷泉边挖出一枚刻着海锚徽记的制服袖扣！阿海船长说这属于三年前突然离职的副厨。' },
  { id: 'pe3', pet: 'naigai', needAff: 3, title: '第3幕 · 花房里的秘制橘酱方', text: '奶盖领着苏晚在玻璃花房花盆下找到奶奶手写的《海风黄金橘酱秘方》，难怪客人们都念念不忘！' },
  { id: 'pe4', pet: 'buding', needAff: 4, title: '第4幕 · 圣诞夜的神秘祝福卡', text: '布丁叼着一封系着红丝带的匿名贺卡跑回来：“致重新点亮潮汐湾灯火的人——你比星光更温暖。”' },
];

export const STORIES = {
  intro: [
    { speaker: 'suwan',    text: '终于回到潮汐湾了！虽然老餐厅蒙了一层灰，但只要一砖一瓦亲手翻新，一定能重现当年的海风传奇！' },
    { speaker: 'xiaotang', text: '晚晚我来撑场啦！先去后厨合成几杯拿铁和热牛角包招待客人，赚够金币就能给餐厅挑三套不同风格的高定装修！' },
    { speaker: 'naigai',   text: '喵呜～悄悄告诉你，宝箱全都是【1→2→3→4级】深度成长（8只1级合出1只传说大宝库！），千万别拿到1级就急着点开哟！' },
  ],
  s_a1_1: [
    { speaker: 'chenzhou', text: '拱门一换上，整条海滨街都亮起来了！我在旧门框后发现半张焦黑的订货单……看来当年那场意外没那么简单。' },
    { speaker: 'suwan',    text: '谢谢沉舟！收下这个红色母体宝箱，攒两只合成 2 级再打开，就能让咖啡机和烘焙篮越升越强！' },
  ],
  s_a1_2: [
    { speaker: 'marco',    text: '哇哦！这台海景咖啡吧台太有范儿了！提醒你，母体从 Lv.1 到 Lv.10 一共 10 级，Lv.1–4 的零碎部件可以先放进「母体工坊」完全不占格子！' },
  ],
  s_a1_3: [
    { speaker: 'xiaotang', text: '地板餐桌焕然一新！我刚才拍了一张全景发小红书，评论区全在问海风餐厅什么时候开业，顾客订单马上暴涨啦！' },
  ],
  s_a1_4: [
    { speaker: 'mingxuan', text: '这盏吊灯的折射光刚好落在海面上……苏小姐，你不仅手艺惊艳，审美也比我预想得更出众。' },
  ],
  s_a1_5: [
    { speaker: 'suwan',    text: '拆掉木板后海风一下子涌进来了！奶盖在窗台缝里刨出了一枚刻着“灯塔 12 号”的黄铜钥匙……' },
    { speaker: 'naigai',   text: '喵呜！（得意摇尾巴）去一级海湾大地图看看吧，落日悬崖露台和圣诞雪屋都在向我们招手啦！' },
  ],
  s_a1_6: [
    { speaker: 'chenzhou', text: '海风主餐厅全部翻新完工！收下这份【母体任选箱】，挑你最想升级的母体部件，接着去攻克落日悬崖露台吧！' },
  ],
  s_a2_1: [{ speaker: 'xiaotang', text: '悬崖石拱门太出片了！站在这里能俯瞰整个潮汐湾！' }],
  s_a2_2: [{ speaker: 'suwan',    text: '大理石喷泉重新涌出碧蓝海水啦，连海鸥都飞过来停在池边！' }],
  s_a2_3: [{ speaker: 'chenzhou', text: '落日遮阳廊一搭好，傍晚吹着海风喝冰橙汁简直是人间享受。' }],
  s_a2_4: [{ speaker: 'ahai',     text: '调酒亭开张！我把我压箱底的深海渔网秘诀都教给你！' }],
  s_a2_5: [{ speaker: 'mingxuan', text: '今晚的悬崖烛光席，不知苏主厨愿不愿意留一个位置给我？' }],
  s_a2_6: [{ speaker: 'suwan',    text: '落日悬崖露台全区完工！玻璃花房和百年橘园就在前方不远处！' }],
  s_a3_1: [{ speaker: 'grandma',  text: '花园大门重新漆成洁白色，橘子花的香气又飘满整条海湾了！' }],
  s_a3_2: [{ speaker: 'suwan',    text: '维多利亚水晶花房闪闪发亮！阳光透进来像童话书一样美！' }],
  s_a3_3: [{ speaker: 'xiaotang', text: '花房下午茶雅座预约爆满！姐妹们都在催我上英式三层茶点！' }],
  s_a3_4: [{ speaker: 'grandma',  text: '送你一株 4 级花苞橘树！合到 Lv.6 后不用耗费一点体力就能自动向周围掉蜜橘，记得多留几棵别急着全合完哦！' }],
  s_a3_5: [{ speaker: 'chenzhou', text: '薰衣草花径下埋着一封旧信，指明了灯塔当年的守望者就是顾家老管家……' }],
  s_a3_6: [{ speaker: 'suwan',    text: '玻璃花房与橘园完美复兴！下一站：点亮星光游艇码头与百年灯塔！' }],
  s_a4_1: [{ speaker: 'ahai',     text: '新铺的雪松木码头稳稳当当！游艇靠岸就能直达咱们的海鲜露台！' }],
  s_a4_2: [{ speaker: 'mingxuan', text: '白帆游艇队整齐入港，潮汐湾终于找回当年的繁华。' }],
  s_a4_3: [{ speaker: 'marco',    text: '沙滩调酒棚开张大吉，配合现捞帝王蟹盛宴，口碑直接登顶！' }],
  s_a4_4: [{ speaker: 'xiaotang', text: '躺椅、泳圈、冰美式——这才是女生梦想中的满分海岛度假呀！' }],
  s_a4_5: [{ speaker: 'chenzhou', text: '灯塔石阶终于打通，我们离揭开潮汐湾最后秘密只差一步！' }],
  s_a4_6: [{ speaker: 'suwan',    text: '百年灯塔重新点亮海湾！所有误会解开，海风浪漫餐厅正式成为海岸线的璀璨地标！' }],
  s_a5_1: [{ speaker: 'marco',    text: '叮叮当！圣诞雪屋迎宾廊挂满雪松花环，冬日浪漫模式启动！' }],
  s_a5_2: [{ speaker: 'suwan',    text: '红砖壁炉燃起温暖炉火，窗外飘着海风雪花，屋里满是肉桂和烤面包的香气。' }],
  s_a5_3: [{ speaker: 'xiaotang', text: '哇！！星顶巨型圣诞树点亮那一刻我直接尖叫！快合一张圣诞大片！' }],
  s_a5_4: [{ speaker: 'chenzhou', text: '圣诞晚宴长桌摆好了，今晚全镇的朋友都来海风餐厅一起过节！' }],
  s_a5_5: [{ speaker: 'buding',   text: '汪汪！姜饼可可市集开业，暖呼呼的可可香气飘到码头啦！' }],
  s_a5_6: [{ speaker: 'suwan',    text: '圣诞星光雪屋全部装点完毕！祝你和最好的闺蜜圣诞快乐、每天都有浪漫与好运相伴！' }],
};

// 兑换码系统（支持全角自动归一化；lxyno1 隐藏福利码直领 99999 钻！）
export const REDEEM_CODES = {
  LXYNO1:    { hidden: true,  title: '专属隐藏超级福利码', gems: 99999, coins: 0,    energy: 0,   items: [] },
  WELCOME:   { hidden: false, title: '海风开业大礼包',     gems: 88,    coins: 200,  energy: 100, items: ['chest_red_1', 'chest_green_1'] },
  GOSSIP100: { hidden: false, title: '浪漫餐厅致敬礼包',   gems: 120,   coins: 300,  energy: 150, items: ['chest_pick_1', 'tool_hourglass'] },
  XMAS2026:  { hidden: false, title: '圣诞雪夜星光礼',     gems: 188,   coins: 500,  energy: 120, items: ['chest_xmas_2', 'tool_scissors'] },
};

// 每日商店货架（对标浪漫餐厅：免费每日体力箱 + 存钱罐 + 母体部件 + 加速道具）
export const DAILY_SHOP_OFFERS = [
  { id: 'shop_free_energy_chest', name: '每日免费体力盒', desc: '共4级！坚持攒8只合4级雷神库爆300+⚡', itemId: 'chest_energy_1', currency: 'free', price: 0, limit: 1, badge: '每日免费' },
  { id: 'shop_piggy',             name: '粉红小猪存钱罐', desc: '共4级！1级点4留1一路白嫖合大帝猪！',   itemId: 'piggy_1',        currency: 'gems', price: 30, limit: 1, badge: '经典必买' },
  { id: 'shop_coffee_part',       name: '咖啡滤纸 (咖啡Lv.1)', desc: '稳步升级 10 级咖啡母体',            itemId: 'gen_coffee_1',   currency: 'coins', price: 95,  limit: 2, badge: '母体部件' },
  { id: 'shop_bakery_part',       name: '面粉纸袋 (烘焙Lv.1)', desc: '稳步升级 10 级烘焙母体',            itemId: 'gen_bakery_1',   currency: 'coins', price: 95,  limit: 2, badge: '母体部件' },
  { id: 'shop_orange_part',       name: '橘子籽 (橘树Lv.1)',   desc: '迈向零体力自动产橘树！',            itemId: 'gen_orange_1',   currency: 'gems',  price: 16,  limit: 2, badge: '零体神树' },
  { id: 'shop_red_chest',         name: '1级红木补给盒',       desc: '稀有每日限1！囤齐合4级帝国红库',    itemId: 'chest_red_1',    currency: 'gems',  price: 68,  limit: 1, badge: '稀有限购' },
  { id: 'shop_green_chest',       name: '1级绿木碎箱',         desc: '稀有每日限1！囤齐合4级翡翠宝库',    itemId: 'chest_green_1',  currency: 'gems',  price: 58,  limit: 1, badge: '稀有限购' },
  { id: 'shop_hourglass',         name: '时光加速沙漏',         desc: '瞬间清零母体冷却或宝箱计时',        itemId: 'tool_hourglass', currency: 'gems',  price: 24,  limit: 2, badge: '加速神具' },
  { id: 'shop_scissors',          name: '黄金拆分剪刀',         desc: '拆分高阶棋子或重置母体冷却',        itemId: 'tool_scissors',  currency: 'gems',  price: 55,  limit: 1, badge: '策略神具' },
  { id: 'shop_energy_refill',     name: '满罐海风体力 (+100⚡)', desc: '立即补充 100 点体力畅快合成',       itemId: null, giveEnergy: 100, currency: 'gems', price: 15, limit: 5, badge: '超值补体' },
];
