import { Router } from "express";
import userRoutes from "./user/userRoute";
import authRoutes from "./auth/authRoute";
import organizationRoutes from './organization/organizationRoute'
import projectRoutes from './project/projectRoutes'
const router = Router();

router.use("/users", userRoutes);
router.use("/auth", authRoutes);
router.use("/organization", organizationRoutes)
router.use('/projects', projectRoutes)
export default router;
