import { Router, type IRouter } from "express";

const router: IRouter = Router();

const grandsPrix = [
  { id: 1, name: "Monaco Grand Prix", circuit: "Circuit de Monaco", country: "Monaco" },
  { id: 2, name: "British Grand Prix", circuit: "Silverstone Circuit", country: "United Kingdom" },
  { id: 3, name: "Italian Grand Prix", circuit: "Autodromo Nazionale Monza", country: "Italy" },
  { id: 4, name: "Japanese Grand Prix", circuit: "Suzuka International Racing Course", country: "Japan" },
  { id: 5, name: "Brazilian Grand Prix", circuit: "Autódromo José Carlos Pace", country: "Brazil" },
];

router.get("/", (_req, res) => {
  res.json(grandsPrix);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const gp = grandsPrix.find((g) => g.id === id);
  if (!gp) {
    return res.status(404).json({ error: "Grand Prix not found" });
  }
  res.json(gp);
});

export default router;
