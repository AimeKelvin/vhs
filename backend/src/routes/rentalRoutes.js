import express from "express";
import {
  cancelMyRental,
  createRental,
  getAllRentals,
  getDashboardStats,
  getMyRentals,
  getRentalReport
} from "../controllers/rentalController.js";
import { requireAdmin, requireCustomer } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.post("/", requireCustomer, asyncHandler(createRental));
router.get("/my", requireCustomer, asyncHandler(getMyRentals));
router.put("/my/:id/cancel", requireCustomer, asyncHandler(cancelMyRental));
router.get("/admin", requireAdmin, asyncHandler(getAllRentals));
router.get("/admin/report", requireAdmin, asyncHandler(getRentalReport));
router.get("/admin/stats", requireAdmin, asyncHandler(getDashboardStats));

export default router;
