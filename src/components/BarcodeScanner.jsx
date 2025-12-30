import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export default function BarcodeScanner({open, onClose, onDetected}){
  const videoRef = useRef(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!open) return;
    let reader = new BrowserMultiFormatReader();
    let active = true;

    (async () => {
      try{
        const devices = await BrowserMultiFormatReader.listVideoInputDevices();
        const deviceId = devices?.[0]?.deviceId;
        await reader.decodeFromVideoDevice(deviceId, videoRef.current, (result, error) => {
          if (!active) return;
          if (result){
            const txt = result.getText();
            onDetected?.(txt);
            onClose?.();
          }
        });
      }catch(e){
        setErr(String(e?.message || e));
      }
    })();

    return () => {
      active = false;
      try{ reader.reset(); }catch{}
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="card" style={{position:"fixed", inset:16, zIndex:50, overflow:"auto"}}>
      <h2>📷 Barkod Tara</h2>
      <div className="small">Kamerayı barkoda tut. Algılanınca otomatik kapatır.</div>
      <div className="hr" />
      {err ? <div className="pill">❌ {err}</div> : null}
      <video ref={videoRef} style={{width:"100%", borderRadius:14, border:"1px solid var(--border)"}} />
      <div className="hr" />
      <button className="btn secondary" onClick={onClose}>Kapat</button>
    </div>
  );
}
