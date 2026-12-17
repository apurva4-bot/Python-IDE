import { Router, type IRouter } from "express";
import healthRouter from "./health";
import assistantRouter from "./assistant";
import authRouter from "./auth";
import pydeRouter from "./pyde";
import practiceRouter from "./practice";
import { loadUser } from "../lib/accounts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(loadUser);
router.use(authRouter);
router.use(assistantRouter);
router.use(pydeRouter);
router.use(practiceRouter);

export default router;
