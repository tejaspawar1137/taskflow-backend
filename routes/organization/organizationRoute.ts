import express from 'express';
import { protect } from '../../middleware/middleware';
import { createOrganization, deleteOrganization, getOrganization, updateOrganization } from '../../controllers/organizationController';
const router = express.Router()


router.use(protect)
router.post("/", createOrganization)
router.get("/", getOrganization)
router.put("/:id", updateOrganization)
router.delete("/:id", deleteOrganization)
export default router