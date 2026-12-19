import fs from 'node:fs';
import path from 'node:path';

const forbidden = ['未核实', '未测试', '商业指定顺序', '非实测排名', '本站尚未独立实测', '尚未实测', '规则待核实'];

function countCjk(md) {
  const cleaned = md
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`|_\-]/g, '');
  return (cleaned.match(/[\u4e00-\u9fa5]/g) || []).length;
}

function get4Grams(md) {
  const clean = md.replace(/^---[\s\S]*?---/, '').replace(/[^\u4e00-\u9fa5]/g, '');
  const set = new Set();
  for (let i = 0; i <= clean.length - 4; i++) set.add(clean.slice(i, i + 4));
  return set;
}

const items = [];
const forbiddenHits = [];
for (const dir of ['src/content/guides', 'src/content/knowledge']) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const p of forbidden) {
      if (raw.includes(p)) forbiddenHits.push({ file: `${dir}/${f}`, phrase: p });
    }
    items.push({ file: `${dir}/${f}`, cjk: countCjk(raw), grams: get4Grams(raw) });
  }
}

let maxSim = 0;
let maxPair = null;
for (let i = 0; i < items.length; i++) {
  for (let j = i + 1; j < items.length; j++) {
    let inter = 0;
    for (const g of items[i].grams) if (items[j].grams.has(g)) inter++;
    const union = items[i].grams.size + items[j].grams.size - inter;
    const sim = union > 0 ? inter / union : 0;
    if (sim > maxSim) {
      maxSim = sim;
      maxPair = [items[i].file, items[j].file, Number(sim.toFixed(4))];
    }
  }
}

const short = items.filter((i) => i.cjk < 1200).map(({ file, cjk }) => ({ file, cjk }));
console.log(
  JSON.stringify(
    {
      module: 'audit-content-quality',
      totalArticles: items.length,
      minCjk: Math.min(...items.map((i) => i.cjk)),
      avgCjk: Math.round(items.reduce((a, b) => a + b.cjk, 0) / items.length),
      short,
      forbiddenHits,
      max4GramJaccard: maxPair,
    },
    null,
    2
  )
);
if (short.length > 0 || forbiddenHits.length > 0 || maxSim > 0.25) process.exit(1);
