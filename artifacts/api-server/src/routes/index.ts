import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import teamsRouter from "./teams";
import playersRouter from "./players";
import eventsRouter from "./events";
import announcementsRouter from "./announcements";
import rsvpsRouter from "./rsvps";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(teamsRouter);
router.use(playersRouter);
router.use(eventsRouter);
router.use(announcementsRouter);
router.use(rsvpsRouter);

export default router;
