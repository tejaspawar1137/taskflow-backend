import { Response } from "express";
import mongoose from "mongoose";
import Task from "../models/Task";
import Project from "../models/Project";
import Comment from "../models/Comment";
import Attachment from "../models/Attachment";
import TimeEntry from "../models/TimeEntry";
import Activity from "../models/Activity";
import { AuthRequest } from "../middleware/middleware";

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const {
      project,
      title,
      description,
      type,
      priority,
      assignee,
      dueDate,
      storyPoints,
      labels,
    } = req.body;

    if (!project || !title) {
      return res.status(400).json({
        success: false,
        message: "Project and title are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project id",
      });
    }

    const projectDoc = await Project.findOne({
      _id: project,
      isArchived: false,
      "members.user": userId,
    });

    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied",
      });
    }

    projectDoc.taskCounter += 1;
    await projectDoc.save();

    const taskKey = `${projectDoc.key}-${projectDoc.taskCounter}`;

    const defaultStatus =
      projectDoc.settings?.taskStatuses?.find((s) => s.isDefault)?.name ||
      "Todo";

    const task = await Task.create({
      organization: projectDoc.organization,
      project,
      taskKey,
      title,
      description,
      type,
      priority,
      status: defaultStatus,
      assignee: assignee || null,
      reporter: userId,
      dueDate,
      storyPoints,
      labels,
    });

    const populatedTask = await task.populate([
      { path: "assignee", select: "firstName lastName email" },
      { path: "reporter", select: "firstName lastName email" },
      { path: "project", select: "name key" },
    ]);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: populatedTask,
    });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

export const getProjectTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project id",
      });
    }

    const projectDoc = await Project.findOne({
      _id: projectId,
      isArchived: false,
      "members.user": userId,
    });

    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied",
      });
    }

    const tasks = await Task.find({
      project: projectId,
      isArchived: false,
    })
      .populate({ path: "assignee", select: "firstName lastName email" })
      .populate({ path: "reporter", select: "firstName lastName email" })
      .populate({ path: "project", select: "name key" })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("Get project tasks error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch project tasks",
    });
  }
};

export const getTaskDetails = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { taskId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task id",
      });
    }

    const task = await Task.findOne({
      _id: taskId,
      isArchived: false,
    })
      .populate({ path: "assignee", select: "firstName lastName email" })
      .populate({ path: "reporter", select: "firstName lastName email" })
      .populate({ path: "project", select: "name key members user isArchived" });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    const projectId = task.project;

    const projectDoc = await Project.findOne({
      _id: projectId,
      isArchived: false,
      "members.user": userId,
    });

    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error("Get task details error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch task details",
    });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { taskId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task id",
      });
    }

    const task = await Task.findOne({
      _id: taskId,
      isArchived: false,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    const projectDoc = await Project.findOne({
      _id: task.project,
      isArchived: false,
      "members.user": userId,
    });

    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    const {
      title,
      description,
      type,
      status,
      priority,
      assignee,
      dueDate,
      storyPoints,
      labels,
    } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (type !== undefined) task.type = type;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (assignee !== undefined) task.assignee = assignee || null;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (storyPoints !== undefined) task.storyPoints = storyPoints;
    if (labels !== undefined) task.labels = labels;

    await task.save();

    const populatedTask = await task.populate([
      { path: "assignee", select: "firstName lastName email" },
      { path: "reporter", select: "firstName lastName email" },
      { path: "project", select: "name key" },
    ]);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: populatedTask,
    });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { taskId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task id",
      });
    }

    const task = await Task.findOne({
      _id: taskId,
      isArchived: false,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    const projectDoc = await Project.findOne({
      _id: task.project,
      isArchived: false,
      "members.user": userId,
    });

    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    task.isArchived = true;
    await task.save();

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};

/* ==========================================
   PARTIAL UPDATES
   ========================================== */
export const updateTaskStatus = updateTask;
export const updateTaskPriority = updateTask;
export const updateTaskAssignee = updateTask;

/* ==========================================
   COMMENTS
   ========================================== */
export const getTaskComments = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const comments = await Comment.find({ task: taskId })
      .populate("user", "firstName lastName profilePicture")
      .sort({ createdAt: 1 });
    res.status(200).json({ success: true, data: comments });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch comments" });
  }
};

export const addTaskComment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { taskId } = req.params;
    const { content } = req.body;

    const comment = await Comment.create({
      task: taskId,
      user: userId,
      content,
    });
    await comment.populate("user", "firstName lastName profilePicture");

    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add comment" });
  }
};

export const deleteTaskComment = async (req: AuthRequest, res: Response) => {
  try {
    const { commentId } = req.params;
    await Comment.findByIdAndDelete(commentId);
    res.status(200).json({ success: true, message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete comment" });
  }
};

/* ==========================================
   SUBTASKS
   ========================================== */
export const getSubtasks = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const subtasks = await Task.find({ parent: taskId, isArchived: false })
      .populate("assignee", "firstName lastName")
      .populate("priority")
      .populate("status");
    res.status(200).json({ success: true, data: subtasks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch subtasks" });
  }
};

export const createSubtask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const parentTask = await Task.findById(taskId);
    if (!parentTask) {
      return res
        .status(404)
        .json({ success: false, message: "Parent task not found" });
    }

    req.body.project = parentTask.project;
    req.body.parent = taskId;
    // req.body.type = "subtask"; // Optional: enforce type

    // Call createTask logic
    return createTask(req, res);
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create subtask" });
  }
};

/* ==========================================
   LINKED TASKS
   ========================================== */
export const getLinkedTasks = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const task = await Task.findById(taskId).populate(
      "linkedTasks.task",
      "title status priority taskKey"
    );
    if (!task)
      return res.status(404).json({ success: false, message: "Task not found" });

    res.status(200).json({ success: true, data: task.linkedTasks || [] });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch linked tasks" });
  }
};

export const addLinkedTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { linkedTaskId, type } = req.body;

    const task = await Task.findById(taskId);
    if (!task)
      return res.status(404).json({ success: false, message: "Task not found" });

    task.linkedTasks = task.linkedTasks || [];
    // Check duplicate
    if (!task.linkedTasks.some((l) => l.task.toString() === linkedTaskId)) {
      task.linkedTasks.push({
        task: linkedTaskId,
        type: type || "relates_to",
      });
      await task.save();
    }

    res.status(200).json({ success: true, message: "Linked task added" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to link task" });
  }
};

export const removeLinkedTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId, linkedTaskId } = req.params;
    const task = await Task.findById(taskId);
    if (!task)
      return res.status(404).json({ success: false, message: "Task not found" });

    if (task.linkedTasks) {
      task.linkedTasks = task.linkedTasks.filter(
        (l) => l.task.toString() !== linkedTaskId
      );
      await task.save();
    }

    res.status(200).json({ success: true, message: "Linked task removed" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to remove linked task" });
  }
};

/* ==========================================
   WATCHERS & LABELS
   ========================================== */
export const addTaskWatcher = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const userId = req.user?._id;

    await Task.findByIdAndUpdate(taskId, { $addToSet: { watchers: userId } });
    res.status(200).json({ success: true, message: "Watcher added" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add watcher" });
  }
};

export const removeTaskWatcher = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId, userId } = req.params;
    await Task.findByIdAndUpdate(taskId, { $pull: { watchers: userId } });
    res.status(200).json({ success: true, message: "Watcher removed" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to remove watcher" });
  }
};

export const getTaskWatchers = async (req: AuthRequest, res: Response) => {
    try {
        const { taskId } = req.params;
        const task = await Task.findById(taskId).populate("watchers", "firstName lastName email profilePicture");
        if (!task) return res.status(404).json({ success: false, message: "Task not found" });
        res.status(200).json({ success: true, data: task.watchers });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to get watchers" });
    }
}

export const addTaskLabel = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { label } = req.body; // Expecting string

    await Task.findByIdAndUpdate(taskId, { $addToSet: { labels: label } });
    res.status(200).json({ success: true, message: "Label added" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add label" });
  }
};

export const removeTaskLabel = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId, labelId } = req.params; // labelId might be the string itself
    await Task.findByIdAndUpdate(taskId, { $pull: { labels: labelId } });
    res.status(200).json({ success: true, message: "Label removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to remove label" });
  }
};

/* ==========================================
   FILTERS & SEARCH
   ========================================== */
export const getMyTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const tasks = await Task.find({
      assignee: userId,
      isArchived: false,
      status: { $ne: "Done" },
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch my tasks" });
  }
};

export const getAssignedTasks = getMyTasks;

export const getCreatedTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const tasks = await Task.find({
      reporter: userId,
      isArchived: false,
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch created tasks" });
  }
};

export const getWatchingTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const tasks = await Task.find({
      watchers: userId,
      isArchived: false,
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch watching tasks" });
  }
};

export const getOverdueTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const tasks = await Task.find({
      assignee: userId,
      isArchived: false,
      dueDate: { $lt: new Date() },
      status: { $ne: "Done" }, 
    }).sort({ dueDate: 1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch overdue tasks" });
  }
};

export const searchTasks = async (req: AuthRequest, res: Response) => {
  try {
    const { q } = req.query;
    if (!q)
      return res
        .status(400)
        .json({ success: false, message: "Query required" });

    // Simple regex search on title/key
    const query: any = {
      $or: [
        { title: { $regex: q, $options: "i" } },
        { taskKey: { $regex: q, $options: "i" } },
      ],
      isArchived: false,
    };

    const tasks = await Task.find(query).limit(20);

    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Search failed" });
  }
};

/* ==========================================
   ATTACHMENTS & TIME ENTRIES
   ========================================== */
export const getTaskAttachments = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const attachments = await Attachment.find({ task: taskId });
    res.status(200).json({ success: true, data: attachments });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch attachments" });
  }
};

export const getTaskTimeEntries = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const entries = await TimeEntry.find({ task: taskId }).populate(
      "user",
      "firstName lastName"
    );
    res.status(200).json({ success: true, data: entries });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch time entries" });
  }
};

export const addTaskTimeEntry = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { taskId } = req.params;
    const { startTime, endTime, duration, description } = req.body;

    const entry = await TimeEntry.create({
      task: taskId,
      user: userId,
      startTime,
      endTime,
      duration,
      description,
    });

    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add time entry" });
  }
};

/* ==========================================
   ACTIVITY & HISTORY
   ========================================== */
export const getTaskActivity = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const activities = await Activity.find({ task: taskId })
      .populate("user", "firstName lastName profilePicture")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch activity" });
  }
};

export const getTaskHistory = getTaskActivity;

/* ==========================================
   ATTACHMENTS (Additional)
   ========================================== */
export const addTaskAttachment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { taskId } = req.params;
    const { filename, url, size, mimetype } = req.body;

    const attachment = await Attachment.create({
      task: taskId,
      uploader: userId,
      filename,
      url,
      size,
      mimetype: mimetype || "application/octet-stream"
    });
    
    await attachment.populate("uploader", "firstName lastName");
    res.status(201).json({ success: true, data: attachment });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add attachment" });
  }
};

export const deleteTaskAttachment = async (req: AuthRequest, res: Response) => {
  try {
    const { attachmentId } = req.params;
    await Attachment.findByIdAndDelete(attachmentId);
    res.status(200).json({ success: true, message: "Attachment deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete attachment" });
  }
};

/* ==========================================
   COMMENTS (Update)
   ========================================== */
export const updateTaskComment = async (req: AuthRequest, res: Response) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    
    const comment = await Comment.findByIdAndUpdate(
      commentId, 
      { content }, 
      { new: true }
    ).populate("user", "firstName lastName profilePicture");
    
    res.status(200).json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update comment" });
  }
};

/* ==========================================
   SUBTASKS (Update/Delete Wrappers)
   ========================================== */
export const updateSubtask = updateTask;
export const deleteSubtask = deleteTask;

/* ==========================================
   MOVE & DUPLICATE
   ========================================== */
export const moveTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { projectId } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ success: false, message: "Invalid project ID" });
    }

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const targetProject = await Project.findOne({
        _id: projectId,
        isArchived: false,
        "members.user": req.user?._id
    });

    if (!targetProject) {
        return res.status(403).json({ success: false, message: "Access denied to target project" });
    }

    if (task.project.toString() === projectId) {
        return res.status(400).json({ success: false, message: "Task is already in this project" });
    }

    targetProject.taskCounter += 1;
    await targetProject.save();
    const newTaskKey = `${targetProject.key}-${targetProject.taskCounter}`;

    task.project = projectId;
    task.taskKey = newTaskKey;
    task.organization = targetProject.organization;
    await task.save();

    res.status(200).json({ success: true, data: task, message: "Task moved successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to move task" });
  }
};

export const duplicateTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const userId = req.user?._id;

    const originalTask = await Task.findById(taskId);
    if (!originalTask) return res.status(404).json({ success: false, message: "Task not found" });

    const project = await Project.findById(originalTask.project);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    project.taskCounter += 1;
    await project.save();
    const newTaskKey = `${project.key}-${project.taskCounter}`;

    const { _id, createdAt, updatedAt, ...restTaskData } = originalTask.toObject();

    const newTask = await Task.create({
        ...restTaskData,
        taskKey: newTaskKey,
        status: "Todo",
        reporter: userId,
        assignee: null,
        linkedTasks: [],
        watchers: [],
        labels: originalTask.labels,
        timeTracking: { estimated: originalTask.timeTracking?.estimated || 0, logged: 0 },
        isArchived: false
    });

    res.status(201).json({ success: true, data: newTask, message: "Task duplicated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to duplicate task" });
  }
};

/* ==========================================
   DUE DATE FILTERS
   ========================================== */
export const getTasksDueToday = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?._id;
        const startOfDay = new Date();
        startOfDay.setHours(0,0,0,0);
        const endOfDay = new Date();
        endOfDay.setHours(23,59,59,999);

        const tasks = await Task.find({
            assignee: userId,
            isArchived: false,
            dueDate: { $gte: startOfDay, $lte: endOfDay },
            status: { $ne: "Done" }
        });
        res.status(200).json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch tasks due today" });
    }
};

export const getTasksDueThisWeek = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?._id;
        const now = new Date();
        const endOfWeek = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day == 0 ? -6:1) + 6; // Adjust to Sunday
        endOfWeek.setDate(diff);
        endOfWeek.setHours(23,59,59,999);
        
        const tasks = await Task.find({
            assignee: userId,
            isArchived: false,
            dueDate: { $gte: now, $lte: endOfWeek },
            status: { $ne: "Done" }
        });
        res.status(200).json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch tasks due this week" });
    }
};

/* ==========================================
   BULK OPERATIONS
   ========================================== */
export const bulkUpdateTasks = async (req: AuthRequest, res: Response) => {
    try {
        const { taskIds, updates } = req.body;
        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            return res.status(400).json({ success: false, message: "No task IDs provided" });
        }

        await Task.updateMany(
            { _id: { $in: taskIds } },
            { $set: updates }
        );
        
        res.status(200).json({ success: true, message: "Tasks updated successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to bulk update tasks" });
    }
};

export const bulkDeleteTasks = async (req: AuthRequest, res: Response) => {
    try {
        const { taskIds } = req.body;
        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            return res.status(400).json({ success: false, message: "No task IDs provided" });
        }

        await Task.updateMany(
            { _id: { $in: taskIds } },
            { $set: { isArchived: true } }
        );
        
        res.status(200).json({ success: true, message: "Tasks deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to bulk delete tasks" });
    }
};

export const bulkMoveTasks = async (req: AuthRequest, res: Response) => {
    try {
        const { taskIds, projectId } = req.body;
        if (!Array.isArray(taskIds) || !projectId) {
            return res.status(400).json({ success: false, message: "Invalid input" });
        }

        const targetProject = await Project.findOne({
             _id: projectId,
             isArchived: false,
             "members.user": req.user?._id
        });
        
        if (!targetProject) {
            return res.status(403).json({ success: false, message: "Access denied to target project" });
        }

        let movedCount = 0;
        for (const id of taskIds) {
             const task = await Task.findById(id);
             if (task && task.project.toString() !== projectId) {
                 targetProject.taskCounter += 1;
                 task.project = projectId;
                 task.taskKey = `${targetProject.key}-${targetProject.taskCounter}`;
                 task.organization = targetProject.organization;
                 await task.save();
                 movedCount++;
             }
        }
        await targetProject.save();

        res.status(200).json({ success: true, message: `${movedCount} tasks moved successfully` });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to bulk move tasks" });
    }
};

export const getAllTasks = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?._id;
        const projects = await Project.find({ "members.user": userId, isArchived: false }).select('_id');
        const projectIds = projects.map(p => p._id);

        const tasks = await Task.find({
            project: { $in: projectIds },
            isArchived: false
        }).limit(50).sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch all tasks" });
    }
};

export const createProjectTask = async (req: AuthRequest, res: Response) => {
  if (req.params.projectId) {
    req.body.project = req.params.projectId;
  }
  return createTask(req, res);
};
