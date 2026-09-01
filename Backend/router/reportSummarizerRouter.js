import express from "express";
import {
  analyzeReport,
  getMyReportSummaries,
} from "../controller/reportSummarizerController.js";
import { isPatientAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/analyze", isPatientAuthenticated, analyzeReport);
router.get("/my", isPatientAuthenticated, getMyReportSummaries);

export default router;
