import { Router } from "express";
import { protect } from "../../middleware/middleware";
import { getUserInfo, updateUserInfo, updateUserProfile } from "../../controllers/userController";
import { upload } from "../../middleware/upload";

const router = Router();

router.get("/getUser", protect, getUserInfo );
router.put("/updateUser", protect, updateUserInfo)
router.put("/updateProfileImage", protect, upload.single('image'), updateUserProfile)
export default router;
