import { Router } from "express";

const router = Router();

const gps = [
  { id: "bahrain", name: "Bahrain GP", circuit: "Sakhir", country: "Bahrain" },
  { id: "saudi", name: "Saudi Arabian GP", circuit: "Jeddah", country: "Saudi Arabia" },
  { id: "australia", name: "Australian GP", circuit: "Melbourne", country: "Australia" },
  { id: "japan", name: "Japanese GP", circuit: "Suzuka", country: "Japan" },
  { id: "china", name: "Chinese GP", circuit: "Shanghai", country: "China" },
  { id: "miami", name: "Miami GP", circuit: "Miami", country: "USA" },
  { id: "imola", name: "Emilia Romagna GP", circuit: "Imola", country: "Italy" },
  { id: "monaco", name: "Monaco GP", circuit: "Monte Carlo", country: "Monaco" },
  { id: "spain", name: "Spanish GP", circuit: "Barcelona", country: "Spain" },
  { id: "canada", name: "Canadian GP", circuit: "Montreal", country: "Canada" },
  { id: "austria", name: "Austrian GP", circuit: "Red Bull Ring", country: "Austria" },
  { id: "uk", name: "British GP", circuit: "Silverstone", country: "UK" },
  { id: "hungary", name: "Hungarian GP", circuit: "Hungaroring", country: "Hungary" },
  { id: "belgium", name: "Belgian GP", circuit: "Spa-Francorchamps", country: "Belgium" },
  { id: "netherlands", name: "Dutch GP", circuit: "Zandvoort", country: "Netherlands" },
  { id: "italy", name: "Italian GP", circuit: "Monza", country: "Italy" },
  { id: "singapore", name: "Singapore GP", circuit: "Marina Bay", country: "Singapore" },
  { id: "usa", name: "United States GP", circuit: "Austin", country: "USA" },
  { id: "mexico", name: "Mexico City GP", circuit: "Hermanos Rodriguez", country: "Mexico" },
  { id: "brazil", name: "Brazilian GP", circuit: "Interlagos", country: "Brazil" },
  { id: "abu", name: "Abu Dhabi GP", circuit: "Yas Marina", country: "UAE" }
];

router.get("/gps", (_req, res) => {
  res.json(gps);
});

router.get("/gps/:id", (req, res) => {
  const gp = gps.find(g => g.id === req.params.id);
  res.json(gp || null);
});

export default router;