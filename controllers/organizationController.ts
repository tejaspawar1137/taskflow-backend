import {Response, NextFunction } from "express";
import mongoose from "mongoose";
import Organization from "../models/Organization";
import { AuthRequest } from "../middleware/middleware";




export const createOrganization =  async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
const {name, slug, description, logo, website, industry, size, settings, branding} = req.body;
 

  if(!name || !slug) {
    return res.status(400).json({
        success: false, 
        message: "Please provide name and slug"
    })
  }

   const existingOrgs = await Organization.findOne({slug: slug.toLowerCase()})

    if(existingOrgs) {
        return res.status(400).json({
            success: false,
            message: "Organization with this slug already exists"
        })
    }

    const organization = await Organization.create({
        name,
        slug: slug.toLowerCase(),
        description,
        logo, 
        website,
        industry,
        size,
        owner: req.user._id,
        settings,
        branding
    })

    await Organization.populate("owner", "firstName lastName email")

    res.status(201).json({
        success: true, 
        message: "Organization created successfully!",
        data: organization
    })
} catch (error: unknown) {
  console.error("Create organization error:", error);

  // Duplicate key error (MongoDB)
  if (
    error instanceof mongoose.Error &&
    (error as any).code === 11000
  ) {
    return res.status(400).json({
      success: false,
      message: "Organization with this slug already exists",
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(error.errors).map(
      (err) => err.message
    );

    return res.status(400).json({
      success: false,
      message: messages.join(", "),
    });
  }

  if (error instanceof Error) {
    return res.status(500).json({
      success: false,
      message: "Error creating organization",
      error: error.message,
    });
  }

  res.status(500).json({
    success: false,
    message: "Unknown error occurred",
  });
}

};

export const getOrganization = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {};

export const updateOrganization = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {};

export const deleteOrganization = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {};
