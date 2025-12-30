export function analyzeRisks(text) {
  const t = (text || "").toLowerCase();
  const hits = [];
  const rules = [
    { label: "Palm yağı", re: /(palmiye yağı|palm oil|\bpalm\b)/i },
    { label: "Çin tuzu (MSG / E621)", re: /(monosodyum glutamat|\bmsg\b|e621)/i },
    { label: "Glikoz / fruktoz şurubu", re: /(yüksek fruktoz|high fructose|glikoz şurubu|fruktoz şurubu|mısır şurubu|glucose syrup|fructose syrup)/i },
    { label: "Hidrojene yağ", re: /(hidrojene|partially hydrogenated|hydrogenated)/i },
    { label: "Trans yağ ifadesi", re: /(trans yağ|trans fat)/i },
    { label: "Tatlandırıcı", re: /(aspartam|acesulfame|sukraloz|sucralose|stevia|sakkarin|cyclamate)/i },
    { label: "Katkı maddesi (E-kodları)", re: /\bE\d{3,4}\b/i },
    { label: "Sodyum benzoat", re: /(sodyum benzoat|sodium benzoate|e211)/i },
    { label: "Potasyum sorbat", re: /(potasyum sorbat|potassium sorbate|e202)/i },
  ];
  for (const r of rules) if (r.re.test(t)) hits.push(r.label);
  return Array.from(new Set(hits));
}

export function extractIngredients(text) {
  const raw = text || "";
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const idx = lines.findIndex(l => /^içindekiler\b/i.test(l) || /^ingredients\b/i.test(l));
  if (idx >= 0) return lines.slice(idx, Math.min(lines.length, idx + 4)).join(" ");
  return raw.slice(0, 400);
}
