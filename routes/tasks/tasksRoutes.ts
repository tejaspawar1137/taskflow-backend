import { Router } from "express";
import {
  createTask,
  getProjectTasks,
  getTaskDetails,
  updateTask,
  deleteTask,
  updateTaskStatus,
  updateTaskPriority,
  updateTaskAssignee,
  getTaskComments,
  addTaskComment,
  deleteTaskComment,
  getSubtasks,
  createSubtask,
  getLinkedTasks,
  addLinkedTask,
  removeLinkedTask,
  getTaskWatchers,
  addTaskWatcher,
  removeTaskWatcher,
  addTaskLabel,
  removeTaskLabel,
  getMyTasks,
  getCreatedTasks,
  getWatchingTasks,
  getOverdueTasks,
  searchTasks,
  getTaskAttachments,
  getTaskTimeEntries,
  addTaskTimeEntry,
  getAllTasks,
  getTaskActivity,
  getTaskHistory,
  addTaskAttachment,
  deleteTaskAttachment,
  updateTaskComment,
  updateSubtask,
  deleteSubtask,
  moveTask,
  duplicateTask,
  getTasksDueToday,
  getTasksDueThisWeek,
  bulkUpdateTasks,
  bulkDeleteTasks,
  bulkMoveTasks
} from "../../controllers/tasksController";
import { protect } from "../../middleware/middleware";

const router = Router();

/**
 * Global Lists & Filters
 * (Must come before /:taskId routes)
 */
router.get("/", protect, getAllTasks);
router.get("/search", protect, searchTasks);
router.get("/my-tasks", protect, getMyTasks);
router.get("/assigned-to-me", protect, getMyTasks); // Alias
router.get("/created-by-me", protect, getCreatedTasks);
router.get("/watching", protect, getWatchingTasks);
router.get("/overdue", protect, getOverdueTasks);
router.get("/due-today", protect, getTasksDueToday);
router.get("/due-this-week", protect, getTasksDueThisWeek);

// Bulk Operations
router.post("/bulk-update", protect, bulkUpdateTasks);
router.post("/bulk-delete", protect, bulkDeleteTasks);
router.post("/bulk-move", protect, bulkMoveTasks);

/**
 * Project scoped
 */
router.post("/", protect, createTask);                // Create task
router.get("/project/:projectId", protect, getProjectTasks); // List tasks by project

/**
 * Task scoped
 */
router.get("/:taskId", protect, getTaskDetails);      // Task details
router.put("/:taskId", protect, updateTask);          // Update task
router.delete("/:taskId", protect, deleteTask);       // Soft delete

router.post("/:taskId/move", protect, moveTask);
router.post("/:taskId/duplicate", protect, duplicateTask);
router.get("/:taskId/activity", protect, getTaskActivity);
router.get("/:taskId/history", protect, getTaskHistory);

// Partials
router.patch("/:taskId/status", protect, updateTaskStatus);
router.patch("/:taskId/priority", protect, updateTaskPriority);
router.patch("/:taskId/assignee", protect, updateTaskAssignee);

// Comments
router.get("/:taskId/comments", protect, getTaskComments);
router.post("/:taskId/comments", protect, addTaskComment);
router.put("/:taskId/comments/:commentId", protect, updateTaskComment);
router.delete("/:taskId/comments/:commentId", protect, deleteTaskComment);

// Subtasks
router.get("/:taskId/subtasks", protect, getSubtasks);
router.post("/:taskId/subtasks", protect, createSubtask);
router.put("/:taskId/subtasks/:subtaskId", protect, updateSubtask);
router.delete("/:taskId/subtasks/:subtaskId", protect, deleteSubtask);

// Linked Tasks
router.get("/:taskId/linked-tasks", protect, getLinkedTasks);
router.post("/:taskId/linked-tasks", protect, addLinkedTask);
router.delete("/:taskId/linked-tasks/:linkedTaskId", protect, removeLinkedTask);

// Watchers
router.get("/:taskId/watchers", protect, getTaskWatchers);
router.post("/:taskId/watchers", protect, addTaskWatcher);
router.delete("/:taskId/watchers/:userId", protect, removeTaskWatcher);

// Labels
router.post("/:taskId/labels", protect, addTaskLabel);
router.delete("/:taskId/labels/:labelId", protect, removeTaskLabel);

// Attachments & Time
router.get("/:taskId/attachments", protect, getTaskAttachments);
router.post("/:taskId/attachments", protect, addTaskAttachment);
router.delete("/:taskId/attachments/:attachmentId", protect, deleteTaskAttachment);

router.get("/:taskId/time-entries", protect, getTaskTimeEntries);
router.post("/:taskId/time-entries", protect, addTaskTimeEntry);

export default router;
