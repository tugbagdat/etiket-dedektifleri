// OCR text -> nutrition extraction (best-effort)
const MAP = [
  { key: "energyKcal", patterns: [/enerji\s*[:\-]?\s*(\d+([.,]\d+)?)\s*k?cal/i, /energy\s*[:\-]?\s*(\d+([.,]\d+)?)\s*k?cal/i] },
  { key: "fat", patterns: [/yağ\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /fat\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "satFat", patterns: [/doymuş\s*yağ\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /saturat(ed)?\s*fat\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "carb", patterns: [/karbonhidrat\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /carbohydrate\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "sugar", patterns: [/şeker(ler)?\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /sugars?\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "protein", patterns: [/protein\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "salt", patterns: [/tuz\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /salt\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "sodium", patterns: [/sodyum\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /sodium\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
  { key: "fiber", patterns: [/lif\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /fiber\s*[:\-]?\s*(\d+([.,]\d+)?)/i, /fibre\s*[:\-]?\s*(\d+([.,]\d+)?)/i] },
];

export function parseNutritionFromText(text){
  const t = (text || "").replace(/\u00A0/g, " ");
  const out = {};
  for (const item of MAP){
    let found = null;
    for (const re of item.patterns){
      const m = t.match(re);
      if (m){
        // pattern may have numeric group at 1 or 2 depending on regex
        const raw = m[1] ?? m[2];
        if (raw){
          found = toNumber(raw);
          break;
        }
      }
    }
    if (found !== null) out[item.key] = found;
  }
  // serving size (optional)
  const sm = t.match(/porsiyon\s*(boyutu|miktarı)?\s*[:\-]?\s*([\d.,]+\s*(g|ml))/i) || t.match(/serving\s*size\s*[:\-]?\s*([\d.,]+\s*(g|ml))/i);
  if (sm){
    out.servingSize = (sm[2] || sm[1] || "").trim();
  }
  out.per = guessPer(t);
  return out;
}

function toNumber(s){
  const x = String(s).trim().replace(",", ".");
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}

function guessPer(t){
  // try to detect "100 g" mention in table header
  if (/100\s*(g|gr|ml)\b/i.test(t)) return "100g";
  if (/porsiyon\b/i.test(t) || /serving\b/i.test(t)) return "serving";
  return "100g";
}

export function extractLikelyProductName(text){
  // Simple heuristic: pick a line that looks like a product name (letters, not too numeric)
  const lines = (text || "")
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)
    .filter(l => l.length >= 4 && l.length <= 60);

  // Prefer lines with brand/product-like patterns and not nutrition words
  const badWords = /(enerji|kcal|yağ|doymuş|karbonhidrat|şeker|protein|tuz|sodyum|ingredients|içindekiler|nutrition|besin)/i;
  const scored = lines.map(l => {
    let score = 0;
    if (!badWords.test(l)) score += 2;
    if (/^[A-ZÇĞİÖŞÜ0-9 ]+$/.test(l)) score += 1;
    if (/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(l)) score += 1;
    if (/\d/.test(l)) score -= 1;
    if (l.split(" ").length >= 2) score += 1;
    return { l, score };
  }).sort((a,b) => b.score - a.score);

  return scored[0]?.l || null;
}
