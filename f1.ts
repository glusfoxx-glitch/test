import { Router } from "express";

const f1Router = Router();

// Données mock V1
const gps = [
  {
    id: "monaco",
    name: "Grand Prix de Monaco",
    circuit: "Circuit de Monaco",
    country: "Monaco",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/36/Monte_Carlo_Formula_1_track_map.svg",
    sessions: {
      fp1: { name: "EL1", date: "2026-05-22 13:30" },
      fp2: { name: "EL2", date: "2026-05-22 17:00" },
      quali: { name: "Qualifications", date: "2026-05-23 16:00" },
      race: { name: "Course", date: "2026-05-24 15:00" }
    }
  }
];

// GET all GP
f1Router.get("/gps", (req, res) => {
  res.json(gps);
});

// GET single GP
f1Router.get("/gps/:id", (req, res) => {
  const gp = gps.find(g => g.id === req.params.id);
  res.json(gp);
});

export default f1Router;