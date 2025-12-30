import React from "react";
import { round1, ingredientWarnings } from "../utils/nutri.js";

export default function Results({product, ocrText}){
  if (!product) return (
    <div className="card">
      <h2>Sonuç</h2>
      <div className="small">Henüz sonuç yok. Fotoğraf ekle (OCR) veya barkod / ürün adı ile ara.</div>
    </div>
  );

  const n = product.nutrients || {};
  const warns = [
    ...ingredientWarnings(product.ingredientsText || ocrText),
    ...(Array.isArray(product.additives) && product.additives.length ? ["Katkı maddesi içeriyor (etiket kontrol et)"] : [])
  ];

  return (
    <div className="card">
      <h2>🔎 Ürün Sonucu</h2>

      <div className="row" style={{justifyContent:"space-between"}}>
        <div>
          <div style={{fontWeight:900,fontSize:16}}>
            {product.name || "Ürün"}
          </div>
          <div className="small">
            {product.brand ? <>Marka: <b>{product.brand}</b> · </> : null}
            {product.barcode ? <>Barkod: <b>{product.barcode}</b></> : null}
            {product.source ? <> · Kaynak: <b>{product.source}</b></> : null}
          </div>
        </div>
        {product.image ? (
          <img alt="Ürün" src={product.image} style={{width:72,height:72,borderRadius:14,objectFit:"cover",border:"1px solid var(--border)"}} />
        ) : null}
      </div>

      <div className="hr" />

      <div className="kpi">
        <div className="box">
          <div className="label">Enerji</div>
          <div className="value">{round1(n.energyKcal) ?? "—"}{n.energyKcal!=null ? " kcal" : ""}</div>
          <div className="small">{n.per === "serving" ? "Porsiyon bazında" : "100 g/ml bazında"}</div>
        </div>
        <div className="box">
          <div className="label">Protein</div>
          <div className="value">{round1(n.protein) ?? "—"}{n.protein!=null ? " g" : ""}</div>
          <div className="small">{n.servingSize ? `Porsiyon: ${n.servingSize}` : " "}</div>
        </div>
        <div className="box">
          <div className="label">Karbonhidrat</div>
          <div className="value">{round1(n.carb) ?? "—"}{n.carb!=null ? " g" : ""}</div>
        </div>
        <div className="box">
          <div className="label">Şeker</div>
          <div className="value">{round1(n.sugar) ?? "—"}{n.sugar!=null ? " g" : ""}</div>
        </div>
        <div className="box">
          <div className="label">Yağ</div>
          <div className="value">{round1(n.fat) ?? "—"}{n.fat!=null ? " g" : ""}</div>
        </div>
        <div className="box">
          <div className="label">Tuz</div>
          <div className="value">{round1(n.salt) ?? "—"}{n.salt!=null ? " g" : ""}</div>
        </div>
      </div>

      <div className="hr" />

      <div className="row" style={{gap:8, flexWrap:"wrap"}}>
        {product.nutriScore ? <span className="pill">Nutri-Score: <b>{String(product.nutriScore).toUpperCase()}</b></span> : null}
        {warns.map((w, i) => <span key={i} className="pill">⚠️ {w}</span>)}
      </div>

      {product.ingredientsText ? (
        <>
          <div className="hr" />
          <div style={{fontWeight:800, marginBottom:6}}>İçindekiler (varsa)</div>
          <div className="small">{product.ingredientsText}</div>
        </>
      ) : null}
    </div>
  );
}
