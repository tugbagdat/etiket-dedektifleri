import React from "react";
import { analyzeRisks, extractIngredients } from "./risk";, { useMemo, useState } from "react";
import Tesseract from "tesseract.js";
import Traffic from "./components/Traffic.jsx";
import Results from "./components/Results.jsx";
import BarcodeScanner from "./components/BarcodeScanner.jsx";
import { parseNutritionFromText, extractLikelyProductName } from "./utils/ocrParse.js";
import { fetchByBarcode, searchByName } from "./utils/openfoodfacts.js";
import { normalizeNutrients } from "./utils/nutri.js";

function fileToDataUrl(file){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function App(){
  const [images, setImages] = useState([]); // {file, url}
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [product, setProduct] = useState(null);
  const [barcode, setBarcode] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [risks, setRisks] = useState([]);

  const nutrients = useMemo(() => product?.nutrients ? normalizeNutrients(product.nutrients) : null, [product]);

  async function onPickFiles(e){
    const files = Array.from(e.target.files || []);
    const next = [];
    for (const f of files){
      const url = await fileToDataUrl(f);
      next.push({file:f, url});
    }
    setImages(next);
    setOcrText("");
    setStatus(`✅ ${next.length} fotoğraf seçildi.`);
  }

  async function runOCR(){
    if (!images.length) return;
    setOcrBusy(true);
    setStatus("OCR çalışıyor… (fotoğraf kalitesine göre 10–30 sn sürebilir)");
    try{
      let fullText = "";
      // Çoklu fotoğrafta hepsini sırayla oku
      for (let i=0;i<images.length;i++){
        const img = images[i];
        const { data } = await Tesseract.recognize(img.url, "tur+eng", {
          logger: m => {
            if (m?.status === "recognizing text"){
              setStatus(`OCR: ${i+1}/${images.length} · %${Math.round((m.progress||0)*100)}`);
            }
          }
        });
        fullText += "\n" + (data?.text || "");
      }
      fullText = fullText.trim();
      setOcrText(fullText);

      const parsed = parseNutritionFromText(fullText);
      const guessedName = extractLikelyProductName(fullText);

      // Ürün nesnesini OCR'dan doldur
      const ocrProduct = {
        source: "ocr",
        barcode: null,
        name: guessedName || "OCR ile yakalanan ürün",
        brand: null,
        image: images[0]?.url || null,
        ingredientsText: null,
        additives: [],
        nutriScore: null,
        nutrients: parsed
      };
      setProduct(ocrProduct);
      setStatus("✅ OCR tamamlandı. Değerleri aşağıda görebilirsin.");
    }catch(err){
      console.error(err);
      setStatus("❌ OCR başarısız: " + (err?.message || String(err)));
    }finally{
      setOcrBusy(false);
    }
  }

  async function loadByBarcode(bc){
    const code = (bc || barcode || "").trim();
    if (!code) return;
    setStatus("Barkod ile aranıyor…");
    try{
      const p = await fetchByBarcode(code);
      if (!p){
        setStatus("❌ Bu barkod OpenFoodFacts'te bulunamadı. Ürün adıyla aramayı dene.");
        return;
      }
      setProduct(p);
      setStatus("✅ Ürün bulundu.");
    }catch(err){
      setStatus("❌ Barkod arama hatası: " + (err?.message || String(err)));
    }
  }

  async function doNameSearch(){
    const q = (nameQuery || "").trim();
    if (!q) return;
    setStatus("Ürün adıyla aranıyor…");
    try{
      const list = await searchByName(q);
      setSearchResults(list.slice(0,8));
      if (!list.length) setStatus("❌ Sonuç yok. Daha kısa/başka isim dene.");
      else setStatus(`✅ ${list.length} sonuç bulundu. Birini seç.`);
    }catch(err){
      setStatus("❌ Arama hatası: " + (err?.message || String(err)));
    }
  }

  const pick = (p) => {
    setProduct(p);
    setStatus("✅ Seçildi.");
  };

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <div className="logo">ED</div>
          <div>
            <h1>Etiket Dedektifleri</h1>
            <p className="sub">Galeriden/kameradan fotoğraf seç · OCR ile oku · Barkod/isim ile değerleri getir</p>
          </div>
        </div>
        <span className="pill">v1.0 · web</span>
      </div>

      {status ? <div className="card"><b>Durum:</b> {status}</div> : null}

      <div className="grid">
        <div className="card">
          <h2>1) Fotoğraf ekle (Galeri + Kamera)</h2>
          <div className="small">
            Aşağıdaki buton, telefonda genelde <b>Kamera</b> veya <b>Galeri</b> seçtirecek şekilde açılır.
            Birden fazla fotoğraf ekleyebilirsin.
          </div>
          <div className="hr" />
          <div className="row">
            {/* KAMERA */}
<label className="btn">
  📷 Kameradan Çek
  <input
    type="file"
    accept="image/*"
    capture="environment"
    multiple
    hidden
    onChange={onPickFiles}
  />
</label>

{/* GALERİ */}
<label className="btn secondary">
  🖼️ Galeriden Seç
  <input
    type="file"
    accept="image/*"
    multiple
    hidden
    onChange={onPickFiles}
  />
</label>
            <button className="btn" onClick={runOCR} disabled={!images.length || ocrBusy}>
              {ocrBusy ? "OCR…" : "Fotoğraftan Oku (OCR)"}
            </button>
            <button className="btn secondary" onClick={() => { setImages([]); setOcrText(""); setProduct(null); setSearchResults([]); setStatus("Temizlendi.");
                setIngredientsText("");
                setRisks([]);}}>
              Sıfırla
            </button>
          </div>

          {images.length ? (
            <>
              <div className="hr" />
              <div className="thumbgrid">
                {images.map((im, idx) => (
                  <div className="thumb" key={idx}>
                    <img src={im.url} alt={`foto-${idx}`} />
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {ocrText ? (
            <>
              <div className="hr" />
              <h2>OCR Metni (Kontrol için)</h2>
              <textarea value={ocrText} onChange={(e)=>setOcrText(e.target.value)} />
              <div className="small">İstersen bu metni düzenleyip tekrar “Fotoğraftan Oku” yapmadan da sonuçları kıyaslayabilirsin.</div>
            </>
          ) : null}
        </div>

        <div className="card">
          <h2>2) Barkod / Ürün Adı ile Değer Getir</h2>
          <div className="small">Barkod/ürün adı ile değerleri <b>OpenFoodFacts</b> üzerinden çeker.</div>
          <div className="hr" />

          <div className="row">
            <input className="input" placeholder="Barkod (örn. 869...)" value={barcode} onChange={(e)=>setBarcode(e.target.value)} />
            <button className="btn" onClick={() => loadByBarcode()}>Barkoddan Bul</button>
            <button className="btn secondary" onClick={() => setScannerOpen(true)}>Kamerayla Tara</button>
          </div>

          <div className="hr" />

          <div className="row">
            <input className="input" placeholder="Ürün adı (örn. sütlü çikolata)" value={nameQuery} onChange={(e)=>setNameQuery(e.target.value)} />
            <button className="btn" onClick={doNameSearch}>İsimle Ara</button>
          </div>

          {searchResults.length ? (
            <>
              <div className="hr" />
              <div style={{fontWeight:800, marginBottom:8}}>Arama Sonuçları</div>
              <table className="table">
                <thead><tr><th>Ürün</th><th>Marka</th><th></th></tr></thead>
                <tbody>
                  {searchResults.map((p, i) => (
                    <tr key={i}>
                      <td>{p.name || "—"}</td>
                      <td>{p.brand || "—"}</td>
                      <td><button className="btn secondary" onClick={()=>pick(p)}>Seç</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : null}
        </div>

        <Results product={product} ocrText={ocrText} />
        <Traffic nutrients={nutrients} />
      </div>

      <div className="card" style={{marginTop:14}}>
        <h2>⚠️ Notlar</h2>
        <ul className="small">
          <li>OCR (fotoğraftan okuma) %100 garanti değil. Etiket eğik/flu ise değerler boş kalabilir.</li>
          <li>“Barkod / Ürün adı” ile arama daha sağlamdır (veri OpenFoodFacts’te varsa).</li>
          <li>Bu proje tamamen istemci tarafında çalışır. İstersen sonra “kayıt/raporlama” (TinyDB benzeri) ekleyebiliriz.</li>
        </ul>
      </div>

      <BarcodeScanner
        open={scannerOpen}
        onClose={()=>setScannerOpen(false)}
        onDetected={(txt)=>{ setBarcode(txt); loadByBarcode(txt); }}
      />
    </div>
  );
}{/* Risk Analizi */}
<section className="card">
  <h2>4) Risk Analizi (İçindekiler)</h2>
  <p className="muted">
    Bu bölüm, içindekiler metninde anahtar kelimeleri arar (palm yağı, MSG/E621, glikoz şurubu vb.). Kesin tıbbi karar değildir.
  </p>

  {ingredientsText ? (
    <>
      <details>
        <summary>İçindekiler metnini göster</summary>
        <pre className="pre">{ingredientsText}</pre>
      </details>

      {risks.length ? (
        <div className="chips">
          {risks.map((r) => (
            <span key={r} className="chip warn">⚠️ {r}</span>
          ))}
        </div>
      ) : (
        <p className="ok">✅ Belirgin risk anahtar kelimesi bulunamadı (veya metin okunamadı).</p>
      )}
    </>
  ) : (
    <p className="muted">Risk analizi için önce OCR çalıştır veya OpenFoodFacts sonucu getir.</p>
  )}
</section>


