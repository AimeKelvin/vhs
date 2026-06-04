import express from "express";
import {
  createVehicle,
  deleteVehicle,
  getAvailableVehicles,
  getVehicle,
  getVehicles,
  updateVehicle
} from "../controllers/vehicleController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.get("/available", requireAuth, asyncHandler(getAvailableVehicles));
router.get("/", requireAdmin, asyncHandler(getVehicles));
router.get("/:id", requireAdmin, asyncHandler(getVehicle));
router.post("/", requireAdmin, asyncHandler(createVehicle));
router.put("/:id", requireAdmin, asyncHandler(updateVehicle));
router.delete("/:id", requireAdmin, asyncHandler(deleteVehicle));

export default router;
