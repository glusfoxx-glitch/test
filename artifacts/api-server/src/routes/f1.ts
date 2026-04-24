import { Router } from "express";

const router = Router();

type GP = {
  id: string;
  name: string;
  circuit: string;
  country: string;
  countryCode: string;
};

const gps: GP[] = [
  { id: "bahrain",     name: "Bahrain GP",          circuit: "Sakhir",              country: "Bahrain",      countryCode: "bh" },
  { id: "saudi",       name: "Saudi Arabian GP",    circuit: "Jeddah",              country: "Saudi Arabia", countryCode: "sa" },
  { id: "australia",   name: "Australian GP",       circuit: "Melbourne",           country: "Australia",    countryCode: "au" },
  { id: "japan",       name: "Japanese GP",         circuit: "Suzuka",              country: "Japan",        countryCode: "jp" },
  { id: "china",       name: "Chinese GP",          circuit: "Shanghai",            country: "China",        countryCode: "cn" },
  { id: "miami",       name: "Miami GP",            circuit: "Miami",               country: "USA",          countryCode: "us" },
  { id: "imola",       name: "Emilia Romagna GP",   circuit: "Imola",               country: "Italy",        countryCode: "it" },
  { id: "monaco",      name: "Monaco GP",           circuit: "Monte Carlo",         country: "Monaco",       countryCode: "mc" },
  { id: "spain",       name: "Spanish GP",          circuit: "Barcelona",           country: "Spain",        countryCode: "es" },
  { id: "canada",      name: "Canadian GP",         circuit: "Montreal",            country: "Canada",       countryCode: "ca" },
  { id: "austria",     name: "Austrian GP",         circuit: "Red Bull Ring",       country: "Austria",      countryCode: "at" },
  { id: "uk",          name: "British GP",          circuit: "Silverstone",         country: "UK",           countryCode: "gb" },
  { id: "hungary",     name: "Hungarian GP",        circuit: "Hungaroring",         country: "Hungary",      countryCode: "hu" },
  { id: "belgium",     name: "Belgian GP",          circuit: "Spa-Francorchamps",   country: "Belgium",      countryCode: "be" },
  { id: "netherlands", name: "Dutch GP",            circuit: "Zandvoort",           country: "Netherlands",  countryCode: "nl" },
  { id: "italy",       name: "Italian GP",          circuit: "Monza",               country: "Italy",        countryCode: "it" },
  { id: "singapore",   name: "Singapore GP",        circuit: "Marina Bay",          country: "Singapore",    countryCode: "sg" },
  { id: "usa",         name: "United States GP",    circuit: "Austin",              country: "USA",          countryCode: "us" },
  { id: "mexico",      name: "Mexico City GP",      circuit: "Hermanos Rodriguez",  country: "Mexico",       countryCode: "mx" },
  { id: "brazil",      name: "Brazilian GP",        circuit: "Interlagos",          country: "Brazil",       countryCode: "br" },
  { id: "abu",         name: "Abu Dhabi GP",        circuit: "Yas Marina",          country: "UAE",          countryCode: "ae" },
];

function withImage(gp: GP) {
  return {
    ...gp,
    image: `https://flagcdn.com/w640/${gp.countryCode}.png`,
  };
}

router.get("/gps", (_req, res) => {
  res.json(gps.map(withImage));
});

router.get("/gps/:id", (req, res) => {
  const gp = gps.find((g) => g.id === req.params.id);
  res.json(gp ? withImage(gp) : null);
});

export default router;
