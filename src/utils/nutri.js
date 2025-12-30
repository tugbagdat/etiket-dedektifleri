export function round1(x){
  if (x === null || x === undefined || Number.isNaN(Number(x))) return null;
  return Math.round(Number(x) * 10) / 10;
}

// UK-style traffic light thresholds per 100g/ml (commonly used)
// Fat: low <=3g, high >17.5g
// Sat fat: low <=1.5g, high >5g
// Sugars: low <=5g, high >22.5g
// Salt: low <=0.3g, high >1.5g
export function trafficLight(n){
  // n: {fat, satFat, sugar, salt} in g per 100
  const res = {};
  res.fat = level(n.fat, 3, 17.5);
  res.satFat = level(n.satFat, 1.5, 5);
  res.sugar = level(n.sugar, 5, 22.5);
  res.salt = level(n.salt, 0.3, 1.5);
  return res;
}

function level(v, lowMax, highMinExclusive){
  if (v === null || v === undefined || Number.isNaN(Number(v))) return {status:"?", cls:"mid", text:"Bilinmiyor"};
  const x = Number(v);
  if (x <= lowMax) return {status:"LOW", cls:"good", text:"Düşük"};
  if (x > highMinExclusive) return {status:"HIGH", cls:"bad", text:"Yüksek"};
  return {status:"MID", cls:"mid", text:"Orta"};
}

// Very lightweight text heuristics for "unhealthy" ingredients
export function ingredientWarnings(text){
  const t = (text || "").toLowerCase();
  const hits = [];
  const rules = [
    { key: "palm", label: "Palm yağı", re: /(palmiye yağı|palm oil|palm)/i },
    { key: "hydrogenated", label: "Hidrojene yağ", re: /(hidrojene|partially hydrogenated|hydrogenated)/i },
    { key: "hfcs", label: "Glikoz/fruktoz şurubu", re: /(yüksek fruktoz|high fructose|glikoz şurubu|fruktoz şurubu)/i },
    { key: "msg", label: "Monosodyum glutamat (MSG)", re: /(monosodyum glutamat|msg)/i },
    { key: "sweeteners", label: "Tatlandırıcı", re: /(aspartam|acesulfame|sukraloz|sucralose|stevia|sakkarin|cyclamate)/i },
    { key: "trans", label: "Trans yağ ifadesi", re: /(trans yağ|trans fat)/i },
  ];
  for (const r of rules){
    if (r.re.test(t)) hits.push(r.label);
  }
  return [...new Set(hits)];
}

export function normalizeNutrients(n){
  // make sure numeric values are numbers or null
  const pick = (k) => {
    const v = n?.[k];
    if (v === undefined || v === null) return null;
    const num = Number(v);
    return Number.isFinite(num) ? num : null;
  };
  return {
    energyKcal: pick("energyKcal"),
    fat: pick("fat"),
    satFat: pick("satFat"),
    carb: pick("carb"),
    sugar: pick("sugar"),
    fiber: pick("fiber"),
    protein: pick("protein"),
    salt: pick("salt"),
    sodium: pick("sodium"),
    servingSize: n?.servingSize || null,
    per: n?.per || "100g"
  };
}
