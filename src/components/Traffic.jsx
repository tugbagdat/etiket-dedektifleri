import React from "react";
import { trafficLight, round1 } from "../utils/nutri.js";

function Row({label, value, unit, badge}){
  return (
    <tr>
      <td>{label}</td>
      <td>{value ?? "—"}{value!=null ? ` ${unit}`:""}</td>
      <td><span className={`badge ${badge.cls}`}>{badge.text}</span></td>
    </tr>
  );
}

export default function Traffic({nutrients}){
  const n = nutrients || {};
  const tl = trafficLight({
    fat: n.fat,
    satFat: n.satFat,
    sugar: n.sugar,
    salt: n.salt
  });

  return (
    <div className="card">
      <h2>🚦 Trafik Işığı (100 g/ml)</h2>
      <div className="small">Bu bölüm şeker/yağ/doymuş yağ/tuz değerlerine göre otomatik uyarı verir.</div>
      <div className="hr" />
      <table className="table">
        <thead>
          <tr><th>Bileşen</th><th>Değer</th><th>Uyarı</th></tr>
        </thead>
        <tbody>
          <Row label="Yağ" value={round1(n.fat)} unit="g" badge={tl.fat} />
          <Row label="Doymuş Yağ" value={round1(n.satFat)} unit="g" badge={tl.satFat} />
          <Row label="Şeker" value={round1(n.sugar)} unit="g" badge={tl.sugar} />
          <Row label="Tuz" value={round1(n.salt)} unit="g" badge={tl.salt} />
        </tbody>
      </table>
    </div>
  );
}
