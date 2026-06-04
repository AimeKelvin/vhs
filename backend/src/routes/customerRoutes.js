import express from "express";
import { getCustomers } from "../controllers/customerController.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.get("/", requireAdmin, asyncHandler(getCustomers));

export default router;
