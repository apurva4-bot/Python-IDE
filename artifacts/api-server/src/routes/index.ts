import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import pydeRouter from "./pyde";
import { loadUser } from "../lib/accounts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(loadUser);
router.use(authRouter);
router.use(pydeRouter);

export default router;
