
import { WATCHLIST, DEFAULT_FILTERS, CATEGORY_META } from './data.js';

export function normalize(value='') {
  return value
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase()
    .replace(/[‐‑‒–—]/g,'-')
    .replace(/[^a-z0-9()+,%.\-\/\s]/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function aliasMatches(text, alias) {
  const n = normalize(alias);
  if (!n) return false;
  if (n.length <= 4 && /^[a-z0-9-]+$/.test(n)) {
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, 'i').test(text);
  }
  return text.includes(n);
}

export function splitIngredients(text='') {
  return text
    .replace(/\r/g,'')
    .split(/[,;\n•·]+/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 300);
}

export function analyzeIngredients(text, filters=DEFAULT_FILTERS) {
  const normalized = normalize(text);
  const findings = [];
  for (const candidate of WATCHLIST) {
    if (!filters[candidate.category]) continue;
    const matched = candidate.aliases.find(alias => aliasMatches(normalized, alias));
    if (matched) findings.push({ ...candidate, matched });
  }

  // Deduplicate same displayed substance+category
  const seen = new Set();
  const unique = findings.filter(f => {
    const key = `${f.name}|${f.category}`;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });

  const categoryCaps = {
    endocrine: 50, cmr: 45, allergen: 22, sensitizer: 24,
    environment: 18, polymer: 12, transparency: 8
  };

  const deductionsByCategory = {};
  for (const cat of Object.keys(categoryCaps)) {
    const sum = unique.filter(f => f.category === cat).reduce((a,b)=>a+b.deduction,0);
    deductionsByCategory[cat] = Math.min(categoryCaps[cat], sum);
  }

  const deductionTotal = Object.values(deductionsByCategory).reduce((a,b)=>a+b,0);
  const score = Math.max(0, Math.round(100 - deductionTotal));

  let grade, tone, summary;
  if (score >= 88) { grade='Muy limpio según tus filtros'; tone='green'; summary='Pocas o ninguna coincidencia con las listas activadas.'; }
  else if (score >= 74) { grade='Bien, con matices'; tone='lime'; summary='Hay algunos ingredientes que conviene revisar.'; }
  else if (score >= 55) { grade='Precaución'; tone='amber'; summary='Hay varias coincidencias relevantes según tus preferencias.'; }
  else { grade='Alta carga de avisos'; tone='red'; summary='Aparecen varias sustancias de prioridad alta o múltiples categorías de aviso.'; }

  const categories = Object.entries(CATEGORY_META)
    .map(([key, meta]) => ({
      key, ...meta,
      count: unique.filter(f => f.category === key).length,
      deduction: deductionsByCategory[key] || 0
    }))
    .filter(x => x.count > 0);

  return {
    text, ingredients: splitIngredients(text), findings: unique,
    score, grade, tone, summary, categories, deductionsByCategory
  };
}
