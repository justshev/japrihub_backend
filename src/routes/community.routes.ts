import { Router } from "express";
import { communityController } from "../controllers/community.controller";

const router = Router();

router.get("/stats", communityController.getStats);
router.get("/top-farmers", communityController.getTopFarmers);
router.get("/regions", communityController.getRegions);
router.get("/recent-members", communityController.getRecentMembers);

export default router;
