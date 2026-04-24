import { Router, type IRouter } from "express";
import healthRouter from "./health";
import f1Router from "./f1";

const router: IRouter = Router();

router.get("/", (_req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API Boilerplate Node.js</title>
    <style>
      :root { color-scheme: light dark; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        max-width: 640px;
        margin: 0 auto;
        padding: 2rem 1.25rem;
        line-height: 1.5;
      }
      h1 { margin-bottom: 0.25rem; }
      p.lead { color: #666; margin-top: 0; }
      ul { padding-left: 1.25rem; }
      li { margin: 0.5rem 0; }
      code {
        background: rgba(127,127,127,0.15);
        padding: 0.15rem 0.4rem;
        border-radius: 4px;
        font-size: 0.95em;
      }
      a { color: #2b6cb0; text-decoration: none; }
      a:hover { text-decoration: underline; }
      .badge {
        display: inline-block;
        background: #38a169;
        color: white;
        padding: 0.15rem 0.5rem;
        border-radius: 999px;
        font-size: 0.75rem;
        vertical-align: middle;
      }
    </style>
  </head>
  <body>
    <h1>API Boilerplate Node.js <span class="badge">en ligne</span></h1>
    <p class="lead">Serveur Express + TypeScript prêt à l'emploi.</p>

    <h2>Points de terminaison</h2>
    <ul>
      <li><a href="/api/healthz"><code>GET /api/healthz</code></a> — vérification de santé</li>
      <li><a href="/api/f1"><code>GET /api/f1</code></a> — liste des Grands Prix</li>
      <li><a href="/api/f1/1"><code>GET /api/f1/:id</code></a> — un Grand Prix par identifiant</li>
    </ul>
  </body>
</html>`);
});

router.use(healthRouter);
router.use("/f1", f1Router);

export default router;