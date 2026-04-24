import { useEffect, useState } from "react";

export default function App() {
  const [gps, setGps] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/f1/gps")
      .then(r => r.json())
      .then(setGps)
      .catch(console.error);
  }, []);

  return (
    <div style={{ padding: 20, background: "#111", color: "white", minHeight: "100vh" }}>
      <h1>🏎️ F1 Calendar</h1>

      {gps.map(gp => (
        <div key={gp.id} style={{ marginBottom: 20, border: "1px solid #333", padding: 10 }}>
          <h2>{gp.name}</h2>
          <p>{gp.circuit} - {gp.country}</p>
          <img src={gp.image} style={{ width: "100%", maxWidth: 400 }} />
        </div>
      ))}
    </div>
  );
}