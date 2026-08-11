import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pydeRouter from "./pyde";

const router: IRouter = Router();

router.use(healthRouter);
router.use(pydeRouter);

export default router;
