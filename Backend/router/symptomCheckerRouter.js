import express from "express";
import { askSymptomChecker } from "../controller/symptomCheckerController.js";
import { isPatientAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/ask", isPatientAuthenticated, askSymptomChecker);

export default router;
