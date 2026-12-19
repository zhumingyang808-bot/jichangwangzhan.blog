export interface KeywordMappingEntry {
  url: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  intent: string;
  pageType: 'home' | 'hub' | 'ranking' | 'tool' | 'brand' | 'guide' | 'knowledge' | 'policy' | 'report';
}

export const CORE_KEYWORD_MAP: KeywordMappingEntry[] = [
  {
    url: '/',
    primaryKeyword: '机场推荐',
    secondaryKeywords: ['机场排行', '机场大全', '机场评测', '机场对比'],
    intent: '中文机场推荐与多维资料检索门户总入口',
    pageType: 'home',
  },
  {
    url: '/airports/',
    primaryKeyword: '机场大全',
    secondaryKeywords: ['机场品牌大全', '机场资料查询', '机场品牌查询'],
    intent: '全量30家机场品牌名录与多条件组合筛选',
    pageType: 'hub',
  },
  {
    url: '/rankings/',
    primaryKeyword: '机场排行榜',
    secondaryKeywords: ['多维机场榜单', '机场推荐排行'],
    intent: '六大分类排行榜总导航与口径说明',
    pageType: 'ranking',
  },
  {
    url: '/compare/',
    primaryKeyword: '机场套餐对比',
    secondaryKeywords: ['机场横向对比', '机场流量对比', '机场品牌参数比较'],
    intent: '最多4家机场并排参数、标称成本与倍率调整成本比较',
    pageType: 'tool',
  },
  {
    url: '/plans/',
    primaryKeyword: '机场价格对比',
    secondaryKeywords: ['机场套餐价格表', '机场套餐数据库', '机场每GB单价'],
    intent: '按付费周期与每GB单价检索全站40档套餐',
    pageType: 'hub',
  },
  {
    url: '/price-history/',
    primaryKeyword: '机场价格历史',
    secondaryKeywords: ['机场调价记录', '机场套餐变化', '优惠码变动档案'],
    intent: '按品牌、时间与周期追踪真实价格基线与变更记录',
    pageType: 'hub',
  },
  {
    url: '/reports/',
    primaryKeyword: '机场行业数据报告',
    secondaryKeywords: ['机场套餐价格统计', '机场流量倍率研究', '品牌资料完整度报告'],
    intent: '基于30家品牌与40档套餐的原创统计与研究报告',
    pageType: 'report',
  },
  {
    url: '/tools/',
    primaryKeyword: '机场流量成本计算工具',
    secondaryKeywords: ['机场每GB价格计算器', '年付月付回本计算'],
    intent: '自助核算流量需求与套餐真实成本',
    pageType: 'tool',
  },
  {
    url: '/verification/',
    primaryKeyword: '机场数据核验中心',
    secondaryKeywords: ['机场信息核查口径', '数据状态说明'],
    intent: '公开数据采集、六级数据状态与复核机制',
    pageType: 'policy',
  },
  {
    url: '/corrections/',
    primaryKeyword: '机场资料纠错与反馈',
    secondaryKeywords: ['价格纠错', '链接失效反馈'],
    intent: '受理用户对品牌价格、优惠码与链接的纠错提交',
    pageType: 'policy',
  },
];

export interface AnnualTopicPlan {
  year: number;
  plannedUrl: string;
  primaryKeyword: string;
  distinctFocus: string;
  status: 'published-base' | 'scheduled-next-year';
}

export const ANNUAL_TOPIC_PLANS: AnnualTopicPlan[] = [
  {
    year: 2026,
    plannedUrl: '/guides/airport-buying-checklist-2026/',
    primaryKeyword: '2026机场推荐与避坑指南',
    distinctFocus: '基于 2026 年 30 家品牌基线、VLESS/IEPL 普及与 1x 倍率核验标准',
    status: 'published-base',
  },
  {
    year: 2027,
    plannedUrl: '/guides/airport-selection-2027/',
    primaryKeyword: '2027机场推荐与年度调价复核',
    distinctFocus: '仅在 2027 年完成全量价格历史追踪与年度调价复核后独立发布，不复制 2026 正文',
    status: 'scheduled-next-year',
  },
];
