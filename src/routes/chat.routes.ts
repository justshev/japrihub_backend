import { Router } from "express";
import { chatController } from "../controllers/chat.controller";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createConversationSchema,
  sendMessageSchema,
  reportConversationSchema,
} from "../validators/chat.validator";

const router = Router();

router.get("/", authenticate, chatController.getConversations);
router.post(
  "/",
  authenticate,
  validate(createConversationSchema),
  chatController.createConversation,
);
router.get("/:id/messages", authenticate, chatController.getMessages);
router.post(
  "/:id/messages",
  authenticate,
  validate(sendMessageSchema),
  chatController.sendMessage,
);
router.patch("/:id/read", authenticate, chatController.markAsRead);
router.post(
  "/:id/report",
  authenticate,
  validate(reportConversationSchema),
  chatController.report,
);

export default router;
