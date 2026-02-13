import { Router } from "express";
import { forumController } from "../controllers/forum.controller";
import { authenticate, optionalAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createPostSchema,
  updatePostSchema,
  createCommentSchema,
  reportSchema,
} from "../validators/forum.validator";

const router = Router();

// Posts
router.get("/posts", forumController.listPosts);
router.get("/posts/:id", optionalAuth, forumController.getPost);
router.post(
  "/posts",
  authenticate,
  validate(createPostSchema),
  forumController.createPost,
);
router.patch(
  "/posts/:id",
  authenticate,
  validate(updatePostSchema),
  forumController.updatePost,
);
router.delete("/posts/:id", authenticate, forumController.deletePost);
router.post("/posts/:id/like", authenticate, forumController.toggleLike);
router.post(
  "/posts/:id/bookmark",
  authenticate,
  forumController.toggleBookmark,
);

// Comments
router.get("/posts/:postId/comments", forumController.getComments);
router.post(
  "/posts/:postId/comments",
  authenticate,
  validate(createCommentSchema),
  forumController.createComment,
);
router.post(
  "/comments/:commentId/like",
  authenticate,
  forumController.toggleCommentLike,
);
router.patch(
  "/comments/:commentId/best-answer",
  authenticate,
  forumController.markBestAnswer,
);
router.post(
  "/comments/:commentId/report",
  authenticate,
  validate(reportSchema),
  (_req, res) => {
    res.json({ success: true, message: "Laporan telah diterima" });
  },
);

export default router;
