import { Router } from "express";
import { userController } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { updateUserSchema } from "../validators/user.validator";

const router = Router();

router.get("/me", authenticate, userController.getMe);
router.patch(
  "/me",
  authenticate,
  validate(updateUserSchema),
  userController.updateMe,
);
router.get("/:id", userController.getPublicProfile);

export default router;
