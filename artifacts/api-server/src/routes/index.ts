import { Router, type IRouter } from "express";
import healthRouter from "./health";
import f1Router from "./f1";

const router: IRouter = Router();

router.use(healthRouter);

// 🏎️ API F1
router.use("/api/f1", f1Router);

export default router;