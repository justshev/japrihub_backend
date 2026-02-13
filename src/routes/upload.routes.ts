import { Router } from "express";
import multer from "multer";
import { uploadController } from "../controllers/upload.controller";
import { authenticate } from "../middleware/auth";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max (validated further in service)
});

const router = Router();

router.post("/", authenticate, upload.single("file"), uploadController.upload);
router.delete("/", authenticate, uploadController.delete);

export default router;
