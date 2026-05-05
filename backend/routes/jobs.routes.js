import express from "express";
import { searchJobs, applyToJob } from "../services/jobs.service.js";

const router = express.Router();

router.get("/search", searchJobs);
router.post("/apply", applyToJob);

export default router;
