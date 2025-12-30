const OFF_BASE = "https://world.openfoodfacts.org";

export async function fetchByBarcode(barcode){
  const url = `${OFF_BASE}/api/v2/product/${encodeURIComponent(barcode)}.json`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("OpenFoodFacts isteği başarısız");
  const data = await r.json();
  if (!data || data.status !== 1) return null;
  return normalizeOFF(data.product);
}

export async function searchByName(q){
  const url = `${OFF_BASE}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=10`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("OpenFoodFacts arama isteği başarısız");
  const data = await r.json();
  const products = (data?.products || []).map(normalizeOFF).filter(Boolean);
  return products;
}

function normalizeOFF(p){
  if (!p) return null;
  const n = p.nutriments || {};
  const pick = (k) => {
    const v = n[k];
    const num = Number(v);
    return Number.isFinite(num) ? num : null;
  };
  // OFF provides per 100g typically with *_100g keys
  const out = {
    source: "openfoodfacts",
    barcode: p.code || null,
    name: p.product_name || p.generic_name || null,
    brand: p.brands || null,
    image: p.image_url || p.image_front_url || null,
    ingredientsText: p.ingredients_text || null,
    additives: p.additives_tags || [],
    nutriScore: p.nutriscore_grade || null,
    nutrients: {
      per: "100g",
      energyKcal: pick("energy-kcal_100g") ?? pick("energy-kcal") ?? pick("energy-kcal_value"),
      fat: pick("fat_100g") ?? pick("fat"),
      satFat: pick("saturated-fat_100g") ?? pick("saturated-fat"),
      carb: pick("carbohydrates_100g") ?? pick("carbohydrates"),
      sugar: pick("sugars_100g") ?? pick("sugars"),
      fiber: pick("fiber_100g") ?? pick("fiber"),
      protein: pick("proteins_100g") ?? pick("proteins"),
      salt: pick("salt_100g") ?? pick("salt"),
      sodium: pick("sodium_100g") ?? pick("sodium"),
      servingSize: p.serving_size || null
    }
  };
  return out;
}
