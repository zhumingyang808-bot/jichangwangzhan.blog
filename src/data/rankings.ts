import { ALL_BRANDS, ALL_PLANS, type BrandRecord, getUnitPricePerGb } from './brands';

export interface RankingCategory {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  criteria: string;
  methodology: string;
  updatedDate: string;
  getItems: () => {
    brand: BrandRecord;
    metricLabel: string;
    metricValue: string;
    reason: string;
  }[];
}

export const RANKING_CATEGORIES: RankingCategory[] = [
  {
    slug: 'overall',
    title: '2026 中文机场综合推荐排行榜（30 家完整档案）',
    shortTitle: '综合推荐榜',
    description:
      '基于站长实测与品牌资料核验的 30 家中文机场综合推荐榜单，前六名固定为快狸、极连云、光年梯、大佬云、光速云、暮光加速。',
    criteria: '前 6 名按站长实测确认顺序固定排列，第 7–30 名按首期档案序列固化排序。',
    methodology: '统一核验套餐价格、计费周期、优惠码及官网直达入口，定期复核并记录变更。',
    updatedDate: '2026-12-18',
    getItems: () =>
      ALL_BRANDS.map((brand) => ({
        brand,
        metricLabel: '入门方案',
        metricValue: `¥${brand.entryPrice}${brand.entryCycle === 'one-time' ? '/次' : '/月'} · ${brand.entryTrafficGb}GB`,
        reason: brand.tagline,
      })),
  },
  {
    slug: 'budget-monthly',
    title: '高性价比月付机场排行榜（按每 GB 成本与月付门槛）',
    shortTitle: '性价比月付榜',
    description:
      '聚焦月付周期套餐，按每 GB 流量单价与入门月费由低到高整理，方便预算敏感用户快速比对。',
    criteria: '仅统计明确标注月付价格与月流量的套餐，排除未标明流量的定制套餐。',
    methodology: '单 GB 成本 = 月付价格 ÷ 月度流量（GB）；相同单价按综合档案序排列。',
    updatedDate: '2026-12-18',
    getItems: () => {
      const monthlyBrands = ALL_BRANDS.map((brand) => {
        const monthlyPlans = brand.plans.filter((p) => p.cycle === 'monthly' && p.trafficGb > 0);
        const bestPlan = monthlyPlans.sort((a, b) => {
          const ua = getUnitPricePerGb(a) ?? 999;
          const ub = getUnitPricePerGb(b) ?? 999;
          return ua - ub;
        })[0];
        return { brand, bestPlan };
      })
        .filter((x) => x.bestPlan)
        .sort((a, b) => {
          const ua = getUnitPricePerGb(a.bestPlan!) ?? 999;
          const ub = getUnitPricePerGb(b.bestPlan!) ?? 999;
          if (Math.abs(ua - ub) > 0.001) return ua - ub;
          return a.brand.rank - b.brand.rank;
        });

      return monthlyBrands.map(({ brand, bestPlan }) => {
        const unit = getUnitPricePerGb(bestPlan!);
        return {
          brand,
          metricLabel: '月付单 GB 成本',
          metricValue: `¥${unit?.toFixed(2)}/GB（${bestPlan!.name} ¥${bestPlan!.price}/月）`,
          reason: `${bestPlan!.name} 提供 ${bestPlan!.trafficGb}GB 月度配额，${bestPlan!.note}`,
        };
      });
    },
  },
  {
    slug: 'annual-value',
    title: '年付省钱机场排行榜（年付真实总价与月均折算）',
    shortTitle: '年付省钱榜',
    description:
      '汇总明确提供年付套餐的机场品牌，同时展示真实年付总价与月均折算金额，帮助长期轻量用户降低开支。',
    criteria: '仅收录原始资料中明确给出年付实付金额与月度流量配额的品牌方案。',
    methodology: '月均折算 = 年付实付金额 ÷ 12；按月均成本从低到高排列。',
    updatedDate: '2026-12-18',
    getItems: () => {
      const yearlyPlans = ALL_PLANS.filter((p) => p.cycle === 'yearly').sort(
        (a, b) => (a.monthlyEquivalent ?? 999) - (b.monthlyEquivalent ?? 999)
      );
      return yearlyPlans.map((plan) => {
        const brand = ALL_BRANDS.find((b) => b.id === plan.brandId)!;
        return {
          brand,
          metricLabel: '年付实付 / 月均',
          metricValue: `¥${plan.price}/年（月均 ¥${plan.monthlyEquivalent?.toFixed(2)}）`,
          reason: `${plan.name}：每 30 天刷新 ${plan.trafficGb}GB，${plan.note}`,
        };
      });
    },
  },
  {
    slug: 'pay-as-you-go',
    title: '永久不限时流量包排行榜（一次性买断按需消耗）',
    shortTitle: '永久不限时榜',
    description:
      '专为低频使用、备用线路储备用户整理的永久不限时一次性流量包榜单，不按月重置过期。',
    criteria: '仅收录明确提供一次性永久/不限时流量套餐的品牌，按总价与流量配额呈现。',
    methodology: '标明一次性总价与总流量配额，方便按使用周期自行估算回本时间。',
    updatedDate: '2026-12-18',
    getItems: () => {
      const onetimeBrands = ALL_BRANDS.filter((b) => b.plans.some((p) => p.cycle === 'one-time'));
      return onetimeBrands.map((brand) => {
        const plan = brand.plans.find((p) => p.cycle === 'one-time')!;
        return {
          brand,
          metricLabel: '一次性买断',
          metricValue: `¥${plan.price} / ${plan.trafficGb > 0 ? `${plan.trafficGb}GB` : '专线终身'}`,
          reason: `${plan.name}：${plan.resetRule}，${plan.note}`,
        };
      });
    },
  },
  {
    slug: 'iepl-streaming',
    title: '专线架构与流媒体/AI 解锁排行榜',
    shortTitle: '专线与解锁榜',
    description:
      '聚焦明确披露 IEPL/IPLC 专线、企业级内网专线、VLESS 协议及流媒体/AI 解锁信息的品牌档案。',
    criteria: '依据品牌原始资料中明确披露的专线架构、节点覆盖数量及解锁说明筛选排序。',
    methodology: '优先展示披露 IEPL/IPLC 专线、节点数量与多平台解锁的品牌，其次为标准三网优化线路。',
    updatedDate: '2026-12-18',
    getItems: () => {
      const prioritySlugs = [
        'kuaili',
        'dalaoyun',
        'xingdaomeng',
        'feimao',
        'weituyun',
        'jilianyun',
        'guangnianti',
        'guangsuyun',
      ];
      return prioritySlugs
        .map((slug) => ALL_BRANDS.find((b) => b.slug === slug)!)
        .filter(Boolean)
        .map((brand) => ({
          brand,
          metricLabel: '线路与节点',
          metricValue: `${brand.lineType} · ${brand.nodeCount}`,
          reason: `${brand.streamingSupport}；${brand.aiSupport}`,
        }));
    },
  },
  {
    slug: 'beginner-friendly',
    title: '新手入门与低门槛机场排行榜（¥20 以内及优惠码专区）',
    shortTitle: '新手入门榜',
    description:
      '适合首次购买机场的新手用户，筛选入门月费在 ¥20 以内或提供明确新人优惠码与自研/简易导入支持的品牌。',
    criteria: '入门月费 ≤ ¥20 或提供专属优惠码，且支持常见一键/URL 订阅导入。',
    methodology: '综合考量入门价格门槛、优惠码可用性及客户端支持情况。',
    updatedDate: '2026-12-18',
    getItems: () => {
      const beginners = ALL_BRANDS.filter(
        (b) => (b.entryCycle === 'monthly' && b.entryPrice <= 20) || Boolean(b.couponCode)
      ).slice(0, 15);
      return beginners.map((brand) => ({
        brand,
        metricLabel: '入门门槛 / 优惠码',
        metricValue: `¥${brand.entryPrice}${brand.entryCycle === 'one-time' ? '/次' : '/月'}${brand.couponCode ? ` · 码 ${brand.couponCode}` : ''}`,
        reason: brand.highlights[0] ?? brand.tagline,
      }));
    },
  },
];

export function getRankingBySlug(slug: string): RankingCategory | undefined {
  return RANKING_CATEGORIES.find((r) => r.slug === slug);
}
