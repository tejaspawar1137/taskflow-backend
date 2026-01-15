import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/middleware";
import mongoose from "mongoose";
import Organization from "../models/Organization";
import Project from "../models/Project";
import Task from "../models/Task";
import Sprint from "../models/Sprint";
import Activity from "../models/Activity";
import Attachment from "../models/Attachment";

export const getAllProjects = async (req: AuthRequest, res: Response) => {
  try {
    const { organizationId } = req.query;
    const userId = req.user?._id;

    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: "Organization id is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(organizationId as string)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization id",
      });
    }

    const orgExists = await Organization.exists({
      _id: organizationId,
      isActive: true,
    });

    if (!orgExists) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    const projects = await Project.find({
      organization: organizationId,
      isArchived: false,
      "members.user": userId,
    })
      .select({
        name: 1,
        key: 1,
        status: 1,
        priority: 1,
        progress: 1,
        dueDate: 1,
        owner: 1,
        taskStats: 1,
        projectImage: 1,
        members: 1,
        color: 1,
        icon: 1
      })
      .populate("organization", "name slug")
      .populate("members.user", "firstName lastName email profilePicture")
      .populate("owner", "firstName lastName profilePicture")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: projects,
    });
  } catch (error: unknown) {
    console.log("Failed to get all projects", error);
    res.status(500).json({ success: false, message: "Failed to get projects" });
  }
};

export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const { organization, name, key, description, color, icon, visibility, startDate, dueDate } = req.body;
    const userId = req.user?._id;

    if (!name || !key || !organization) {
      return res.status(400).json({
        success: false,
        message: "Organization, Name and Key are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(organization)) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization Id",
      });
    }

    const orgExists = await Organization.findOne({ _id: organization });
    if (!orgExists) {
      return res.status(404).json({
        success: false,
        message: "Organization not found",
      });
    }

    const existingProject = await Project.findOne({
      organization,
      key: key.toUpperCase(),
    });

    if (existingProject) {
      return res.status(400).json({
        success: false,
        message: "Project with this key already exists in the organization",
      });
    }

    const project = await Project.create({
      organization,
      name,
      key: key.toUpperCase(),
      description,
      owner: userId,
      color,
      icon,
      visibility,
      startDate,
      dueDate,
      members: [{ user: userId, role: "owner", addedAt: new Date() }],
      settings: {
        taskStatuses: [
          { name: "To Do", color: "#e2e8f0", order: 0, isDefault: true },
          { name: "In Progress", color: "#3b82f6", order: 1 },
          { name: "Done", color: "#22c55e", order: 2, isFinal: true }
        ]
      }
    });

    await project.populate("owner", "firstName lastName profilePicture");

    res.status(201).json({
      success: true,
      data: project,
      message: "Project created successfully",
    });
  } catch (error) {
    console.log("Failed to create project", error);
    res.status(500).json({ success: false, message: "Failed to create project" });
  }
};

export const getProjectDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project Id",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      "members.user": userId,
    })
      .populate("organization", "name slug")
      .populate("members.user", "firstName lastName email profilePicture")
      .populate("owner", "firstName lastName profilePicture email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied",
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error: unknown) {
    console.log(error);
    res.status(500).json({ success: false, message: "Failed to get project details" });
  }
};

export const updateProject = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const updates = req.body;

    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    res.status(200).json({ success: true, data: project, message: "Project updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update project" });
  }
};

export const deleteProject = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    
    // Check if tasks exist, maybe prevent delete? For now, allowing hard delete or soft delete.
    // Usually projects are archived, but this is explicit delete.
    
    const project = await Project.findByIdAndDelete(projectId);
    
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    // Optionally delete related tasks, activities, etc.
    await Task.deleteMany({ project: projectId });

    res.status(200).json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete project" });
  }
};

// Members
export const getProjectMembers = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).populate("members.user", "firstName lastName email profilePicture");
    
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    
    res.status(200).json({ success: true, data: project.members });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch members" });
  }
};

export const addProjectMember = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body;
    
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    
    if (!project.members) {
        project.members = [];
    }

    if (project.members.some(m => m.user.toString() === userId)) {
        return res.status(400).json({ success: false, message: "User already a member" });
    }

    project.members.push({ user: userId, role: role || "member", addedAt: new Date() });
    await project.save();
    
    const updatedProject = await Project.findById(projectId).populate("members.user", "firstName lastName email profilePicture");
    
    res.status(200).json({ success: true, message: "Member added", data: updatedProject?.members });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add member" });
  }
};

export const updateProjectMember = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body;
    
    const project = await Project.findOneAndUpdate(
      { _id: projectId, "members.user": userId },
      { $set: { "members.$.role": role } },
      { new: true }
    );

    if (!project) return res.status(404).json({ success: false, message: "Project or member not found" });
    
    res.status(200).json({ success: true, message: "Member updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update member" });
  }
};

export const removeProjectMember = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, userId } = req.params;
    
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $pull: { members: { user: userId } } },
      { new: true }
    );

    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    
    res.status(200).json({ success: true, message: "Member removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to remove member" });
  }
};

// Activity
export const getProjectActivity = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const activities = await Activity.find({ project: projectId })
      .populate("user", "firstName lastName profilePicture")
      .sort({ createdAt: -1 })
      .limit(50);
      
    res.status(200).json({ success: true, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch activity" });
  }
};

// Stats & Progress
export const getProjectStats = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    
    // Aggregation for task stats
    const stats = await Task.aggregate([
        { $match: { project: new mongoose.Types.ObjectId(projectId) } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
};

export const getProjectProgress = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).select("progress taskStats");
    res.status(200).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch progress" });
  }
};

// Sprints
export const getProjectSprints = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const sprints = await Sprint.find({ project: projectId }).sort({ startDate: 1 });
    res.status(200).json({ success: true, data: sprints });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch sprints" });
  }
};

// Files
export const getProjectFiles = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const files = await Attachment.find({ project: projectId })
      .populate("uploader", "firstName lastName")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: files });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch files" });
  }
};

export const uploadProjectFile = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?._id;
    const { filename, url, size, mimetype, publicId } = req.body;

    const attachment = await Attachment.create({
        project: projectId,
        uploader: userId,
        filename,
        url,
        size,
        mimetype: mimetype || "application/octet-stream",
        publicId
    });
    
    await attachment.populate("uploader", "firstName lastName");
    res.status(201).json({ success: true, data: attachment });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to upload file" });
  }
};

// Labels
export const getProjectLabels = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).select("tags");
    res.status(200).json({ success: true, data: project?.tags || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch labels" });
  }
};

export const addProjectLabel = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const { label } = req.body;
    
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $addToSet: { tags: label } },
      { new: true }
    );
    
    res.status(200).json({ success: true, data: project?.tags });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add label" });
  }
};

export const updateProjectLabel = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, labelId } = req.params; // labelId is the old label
    const { label } = req.body; // new label
    
    const result = await Project.updateOne(
        { _id: projectId, tags: labelId },
        { $set: { "tags.$": label } }
    );

    if (result.matchedCount === 0) {
        return res.status(404).json({ success: false, message: "Label not found" });
    }

    res.status(200).json({ success: true, message: "Label updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update label" });
  }
};

export const deleteProjectLabel = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, labelId } = req.params;
    
    await Project.findByIdAndUpdate(
      projectId,
      { $pull: { tags: labelId } }
    );
    
    res.status(200).json({ success: true, message: "Label removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to remove label" });
  }
};

// Milestones
export const getProjectMilestones = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).select("milestones");
    res.status(200).json({ success: true, data: project?.milestones || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch milestones" });
  }
};

export const addProjectMilestone = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const milestoneData = req.body;
    
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $push: { milestones: milestoneData } },
      { new: true }
    );
    
    res.status(201).json({ success: true, data: project?.milestones });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add milestone" });
  }
};

// Settings
export const updateProjectSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const settings = req.body;
    
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: { settings } },
      { new: true }
    );
    
    res.status(200).json({ success: true, data: project?.settings });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update settings" });
  }
};

// Board
export const getProjectBoard = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).select("settings.taskStatuses");
    res.status(200).json({ success: true, data: project?.settings?.taskStatuses || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch board config" });
  }
};

export const updateProjectBoardColumns = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const { columns } = req.body;
    
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: { "settings.taskStatuses": columns } },
      { new: true }
    );
    
    res.status(200).json({ success: true, data: project?.settings?.taskStatuses });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update board columns" });
  }
};

// Reports
export const getProjectReports = async (req: AuthRequest, res: Response) => {
  // Placeholder
  res.status(200).json({ success: true, data: { message: "Reports endpoint" } });
};

// Archive/Duplicate
export const archiveProject = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findByIdAndUpdate(projectId, { isArchived: true }, { new: true });
    res.status(200).json({ success: true, message: "Project archived", data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to archive project" });
  }
};

export const unarchiveProject = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findByIdAndUpdate(projectId, { isArchived: false }, { new: true });
    res.status(200).json({ success: true, message: "Project unarchived", data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to unarchive project" });
  }
};

export const duplicateProject = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?._id;
    
    const originalProject = await Project.findById(projectId);
    if (!originalProject) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const projectObject = originalProject.toObject();

    const {
      _id,
      createdAt,
      updatedAt,
      ...rest
    } = projectObject;

    const newProject = await Project.create({
      ...rest,
      name: `${originalProject.name} (Copy)`,
      key: `${originalProject.key}-COPY`,
      owner: userId,
      members: [{ user: userId, role: "owner", addedAt: new Date() }],
    });
    
    res.status(201).json({ success: true, data: newProject, message: "Project duplicated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to duplicate project" });
  }
};

// Global
export const getGlobalProjectStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const count = await Project.countDocuments({ "members.user": userId, isArchived: false });
    res.status(200).json({ success: true, data: { totalProjects: count } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch global stats" });
  }
};

export const getRecentProjects = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    // Assuming activity tracks project access or just sort by updatedAt
    const projects = await Project.find({ "members.user": userId, isArchived: false })
      .sort({ updatedAt: -1 })
      .limit(5);
    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch recent projects" });
  }
};

export const getArchivedProjects = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const projects = await Project.find({ "members.user": userId, isArchived: true })
      .populate("organization", "name slug")
      .populate("owner", "firstName lastName");
    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch archived projects" });
  }
};
