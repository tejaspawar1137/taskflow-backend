import express from 'express'
import { 
    createProject, 
    deleteProject, 
    getAllProjects, 
    getProjectDetails, 
    updateProject,
    getProjectMembers,
    addProjectMember,
    updateProjectMember,
    removeProjectMember,
    getProjectActivity,
    getProjectProgress,
    getProjectStats,
    getProjectSprints,
    getProjectFiles,
    uploadProjectFile,
    getProjectLabels,
    addProjectLabel,
    updateProjectLabel,
    deleteProjectLabel,
    getProjectMilestones,
    addProjectMilestone,
    updateProjectSettings,
    getProjectBoard,
    updateProjectBoardColumns,
    getProjectReports,
    archiveProject,
    unarchiveProject,
    duplicateProject,
    getGlobalProjectStats,
    getRecentProjects,
    getArchivedProjects
} from '../../controllers/projectController'
import { protect } from '../../middleware/middleware'
import { getProjectTasks, createProjectTask } from '../../controllers/tasksController'

const router = express.Router()

router.use(protect)

// Global project routes (must come before :projectId)
router.get("/stats", getGlobalProjectStats);
router.get("/recent", getRecentProjects);
router.get("/archived", getArchivedProjects);

// CRUD
router.post("/", createProject);
router.get("/", getAllProjects);
router.get("/:projectId", getProjectDetails);
router.put("/:projectId", updateProject);
router.delete("/:projectId", deleteProject);

// Members
router.get("/:projectId/members", getProjectMembers);
router.post("/:projectId/members", addProjectMember);
router.put("/:projectId/members/:userId", updateProjectMember);
router.delete("/:projectId/members/:userId", removeProjectMember);

// Tasks (Delegating to task controller logic)
router.get("/:projectId/tasks", getProjectTasks);
router.post("/:projectId/tasks", createProjectTask);

// Analytics
router.get("/:projectId/activity", getProjectActivity);
router.get("/:projectId/progress", getProjectProgress);
router.get("/:projectId/stats", getProjectStats);

// Sprints
router.get("/:projectId/sprints", getProjectSprints);

// Files
router.get("/:projectId/files", getProjectFiles);
router.post("/:projectId/files", uploadProjectFile);

// Labels
router.get("/:projectId/labels", getProjectLabels);
router.post("/:projectId/labels", addProjectLabel);
router.put("/:projectId/labels/:labelId", updateProjectLabel);
router.delete("/:projectId/labels/:labelId", deleteProjectLabel);

// Milestones
router.get("/:projectId/milestones", getProjectMilestones);
router.post("/:projectId/milestones", addProjectMilestone);

// Settings
router.put("/:projectId/settings", updateProjectSettings);

// Board
router.get("/:projectId/board", getProjectBoard);
router.put("/:projectId/board/columns", updateProjectBoardColumns);

// Reports
router.get("/:projectId/reports", getProjectReports);

// Archive/Duplicate
router.post("/:projectId/archive", archiveProject);
router.post("/:projectId/unarchive", unarchiveProject);
router.post("/:projectId/duplicate", duplicateProject);

export default router
