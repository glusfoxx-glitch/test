import { Router } from "express";
import healthRouter from "./health";
import f1Router from "./f1";
import newsRouter from "./news";

const router = Router();

// test serveur
router.use(healthRouter);

// F1 API
router.use("/f1", f1Router);
router.use("/f1", newsRouter);

export default router;
