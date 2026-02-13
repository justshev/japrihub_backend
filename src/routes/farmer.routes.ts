import { Router } from "express";
import { farmerController } from "../controllers/farmer.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createFarmerSchema,
  updateFarmerSchema,
  farmerReviewSchema,
  farmerServiceSchema,
  updateFarmerServiceSchema,
} from "../validators/farmer.validator";

const router = Router();

// Farmer CRUD
router.get("/", farmerController.list);
router.get("/:id", farmerController.getById);
router.post(
  "/",
  authenticate,
  validate(createFarmerSchema),
  farmerController.create,
);
router.patch(
  "/:id",
  authenticate,
  validate(updateFarmerSchema),
  farmerController.update,
);

// Farmer Reviews
router.get("/:farmerId/reviews", farmerController.getReviews);
router.post(
  "/:farmerId/reviews",
  authenticate,
  validate(farmerReviewSchema),
  farmerController.createReview,
);

// Farmer Services
router.get("/:farmerId/services", farmerController.getServices);
router.post(
  "/:farmerId/services",
  authenticate,
  validate(farmerServiceSchema),
  farmerController.createService,
);
router.patch(
  "/:farmerId/services/:serviceId",
  authenticate,
  validate(updateFarmerServiceSchema),
  farmerController.updateService,
);
router.delete(
  "/:farmerId/services/:serviceId",
  authenticate,
  farmerController.deleteService,
);

export default router;
