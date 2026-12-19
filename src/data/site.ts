export const SITE_CONFIG = {
  name: '机场网站',
  englishName: 'jichangwangzhan.blog',
  domain: 'https://jichangwangzhan.blog',
  tagline: '中文机场信息检索与选购决策平台',
  description:
    '机场网站（jichangwangzhan.blog）专注中文机场品牌资料查询、套餐价格数据库、多维横向对比与选购决策指南，提供透明的数据核验记录与流量成本计算工具。',
  language: 'zh-CN',
  locale: 'zh_CN',
  email: 'editorial@jichangwangzhan.blog',
  indexNowKey: 'a4f8c29e7b1d40369e2f5c8a1d7b3e90',
  lastVerifiedDate: '2026-12-18',
  establishedYear: 2026,
  version: 'V2.0',
} as const;

export const NAV_ITEMS = [
  {
    label: '机场大全',
    href: '/airports/',
    description: '30家品牌档案与多维条件检索',
  },
  {
    label: '多维榜单',
    href: '/rankings/',
    description: '6大分类排行榜与口径说明',
    children: [
      { label: '综合推荐榜', href: '/rankings/overall/' },
      { label: '性价比月付榜', href: '/rankings/budget-monthly/' },
      { label: '年付省钱榜', href: '/rankings/annual-value/' },
      { label: '永久不限时榜', href: '/rankings/pay-as-you-go/' },
      { label: '专线与解锁榜', href: '/rankings/iepl-streaming/' },
      { label: '新手入门榜', href: '/rankings/beginner-friendly/' },
    ],
  },
  {
    label: '横向对比',
    href: '/compare/',
    description: '最多4家品牌同屏对比与倍率折算',
  },
  {
    label: '套餐价格库',
    href: '/plans/',
    description: '按周期与每GB单价检索',
  },
  {
    label: '研究报告',
    href: '/reports/',
    description: '原创价格统计与资料完整度报告',
  },
  {
    label: '实用工具',
    href: '/tools/',
    description: '流量成本与回本周期计算',
  },
  {
    label: '专题指南',
    href: '/guides/',
    description: '20篇深度选购专题',
  },
  {
    label: '知识库',
    href: '/knowledge/',
    description: '15篇客户端与协议知识',
  },
] as const;

export const FOOTER_COLUMNS = {
  brand: {
    title: '机场网站 · 研究档案',
    summary:
      '开放数据研究中心风格的中文机场信息检索与套餐决策平台。所有品牌套餐、优惠码与官网入口均来自统一数据源并附核验日期与来源状态。',
    contact: 'editorial@jichangwangzhan.blog',
  },
  explore: [
    { label: '机场品牌大全', href: '/airports/' },
    { label: '六大分类排行榜', href: '/rankings/' },
    { label: '多品牌横向对比', href: '/compare/' },
    { label: '套餐价格数据库', href: '/plans/' },
    { label: '机场价格历史', href: '/price-history/' },
    { label: '原创数据研究报告', href: '/reports/' },
    { label: '实用计算工具', href: '/tools/' },
    { label: '选购专题与知识库', href: '/guides/' },
  ],
  governance: [
    { label: '关于机场网站', href: '/about/' },
    { label: '数据核验与更新中心', href: '/verification/' },
    { label: '用户纠错与反馈', href: '/corrections/' },
    { label: '全站更新记录', href: '/changelog/' },
    { label: '编辑与评测政策', href: '/editorial-policy/' },
    { label: '数据来源说明', href: '/data-sources/' },
    { label: '商业推广披露', href: '/disclosure/' },
    { label: '隐私政策', href: '/privacy/' },
  ],
} as const;
