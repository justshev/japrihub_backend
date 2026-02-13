import { Router } from "express";
import { productController } from "../controllers/product.controller";
import { authenticate, optionalAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createProductSchema,
  updateProductSchema,
  productReviewSchema,
} from "../validators/product.validator";

const router = Router();

// Products
router.get("/", optionalAuth, productController.list);
router.get("/:id", optionalAuth, productController.getById);
router.post(
  "/",
  authenticate,
  validate(createProductSchema),
  productController.create,
);
router.patch(
  "/:id",
  authenticate,
  validate(updateProductSchema),
  productController.update,
);
router.delete("/:id", authenticate, productController.delete);
router.post("/:id/wishlist", authenticate, productController.toggleWishlist);

// Product Reviews
router.get("/:productId/reviews", productController.getReviews);
router.post(
  "/:productId/reviews",
  authenticate,
  validate(productReviewSchema),
  productController.createReview,
);
router.post(
  "/:productId/reviews/:reviewId/helpful",
  authenticate,
  productController.markHelpful,
);

export default router;
