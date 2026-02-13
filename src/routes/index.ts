import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import farmerRoutes from "./farmer.routes";
import forumRoutes from "./forum.routes";
import productRoutes from "./product.routes";
import chatRoutes from "./chat.routes";
import uploadRoutes from "./upload.routes";
import communityRoutes from "./community.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/farmers", farmerRoutes);
router.use("/forum", forumRoutes);
router.use("/products", productRoutes);
router.use("/conversations", chatRoutes);
router.use("/upload", uploadRoutes);
router.use("/community", communityRoutes);

// Health check
router.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

export default router;
