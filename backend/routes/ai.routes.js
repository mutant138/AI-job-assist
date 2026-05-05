import express from "express";
import { tailorResume } from "../services/ai.service.js";

const router = express.Router();

router.post("/tailor", tailorResume);

export default router;