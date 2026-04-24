import { Router } from "express";

const router = Router();

const gps = [
  {
    id: "bahrain",
    name: "Bahrain GP",
    circuit: "Sakhir",
    country: "Bahrain",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/29/Bahrain_International_Circuit--Grand_Prix_Layout.svg"
  },
  {
    id: "saudi",
    name: "Saudi Arabian GP",
    circuit: "Jeddah",
    country: "Saudi Arabia",
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a0/Jeddah_Street_Circuit_2021.svg"
  },
  {
    id: "australia",
    name: "Australian GP",
    circuit: "Melbourne",
    country: "Australia",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Melbourne_Grand_Prix_Circuit_2021.svg"
  },
  {
    id: "japan",
    name: "Japanese GP",
    circuit: "Suzuka",
    country: "Japan",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/5c/Suzuka_circuit_map.svg"
  },
  {
    id: "china",
    name: "Chinese GP",
    circuit: "Shanghai",
    country: "China",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/25/Shanghai_International_Racing_Circuit_track_map.svg"
  },
  {
    id: "miami",
    name: "Miami GP",
    circuit: "Miami",
    country: "USA",
    image: "https://upload.wikimedia.org/wikipedia/commons/0/0a/Miami_International_Autodrome.svg"
  },
  {
    id: "imola",
    name: "Emilia Romagna GP",
    circuit: "Imola",
    country: "Italy",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/21/Imola.svg"
  },
  {
    id: "monaco",
    name: "Monaco GP",
    circuit: "Monte Carlo",
    country: "Monaco",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/36/Monte_Carlo_Formula_1_track_map.svg"
  },
  {
    id: "spain",
    name: "Spanish GP",
    circuit: "Barcelona",
    country: "Spain",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Circuit_de_Barcelona-Catalunya.svg"
  },
  {
    id: "canada",
    name: "Canadian GP",
    circuit: "Montreal",
    country: "Canada",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/21/Circuit_Gilles_Villeneuve.svg"
  },
  {
    id: "austria",
    name: "Austrian GP",
    circuit: "Red Bull Ring",
    country: "Austria",
    image: "https://upload.wikimedia.org/wikipedia/commons/b/b2/Red_Bull_Ring_2022.svg"
  },
  {
    id: "uk",
    name: "British GP",
    circuit: "Silverstone",
    country: "UK",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/42/Silverstone_Circuit_2011.svg"
  },
  {
    id: "hungary",
    name: "Hungarian GP",
    circuit: "Hungaroring",
    country: "Hungary",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/91/Hungaroring.svg"
  },
  {
    id: "belgium",
    name: "Belgian GP",
    circuit: "Spa-Francorchamps",
    country: "Belgium",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/54/Spa-Francorchamps_of_Belgium.svg"
  },
  {
    id: "netherlands",
    name: "Dutch GP",
    circuit: "Zandvoort",
    country: "Netherlands",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Circuit_Zandvoort_2020.svg"
  },
  {
    id: "italy",
    name: "Italian GP",
    circuit: "Monza",
    country: "Italy",
    image: "https://upload.wikimedia.org/wikipedia/commons/0/08/Monza_track_map.svg"
  },
  {
    id: "singapore",
    name: "Singapore GP",
    circuit: "Marina Bay",
    country: "Singapore",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/12/Marina_Bay_Street_Circuit_2023.svg"
  },
  {
    id: "usa",
    name: "United States GP",
    circuit: "Austin",
    country: "USA",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/2e/Circuit_of_the_Americas.svg"
  },
  {
    id: "mexico",
    name: "Mexico City GP",
    circuit: "Hermanos Rodriguez",
    country: "Mexico",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/5e/Autodromo_Hermanos_Rodriguez_2015.svg"
  },
  {
    id: "brazil",
    name: "Brazilian GP",
    circuit: "Interlagos",
    country: "Brazil",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Autodromo_Jose_Carlos_Pace_2014.svg"
  },
  {
    id: "abu",
    name: "Abu Dhabi GP",
    circuit: "Yas Marina",
    country: "UAE",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Yas_Marina_Circuit_2021.svg"
  }
];

function toPngThumb(url: string, width = 640): string {
  const m = url.match(
    /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/(.+\.svg)$/i,
  );
  if (!m) return url;
  const [, a, ab, file] = m;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${file}/${width}px-${file}.png`;
}

function withImage<T extends { image?: string }>(item: T): T {
  return item.image ? { ...item, image: toPngThumb(item.image) } : item;
}

router.get("/gps", (_req, res) => {
  res.json(gps.map(withImage));
});

router.get("/gps/:id", (req, res) => {
  const gp = gps.find((g) => g.id === req.params.id);
  res.json(gp ? withImage(gp) : null);
});

export default router;