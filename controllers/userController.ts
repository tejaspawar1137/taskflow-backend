import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/middleware";
import User from "../models/User";
import cloudinary from "../config/cloudinary";


export const updateUserProfile = async (req: AuthRequest, res: Response) => {
try {
  if(!req.file) {
    return res.status(400).json({
      success: false,
        message: "Image file is required",
    })
  }

  const userId = req.user?._id
  // Convert buffer to base64 for Cloudinary
 const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString(
      "base64"
    )}`;

    const uploadResult = await cloudinary.uploader.upload(fileStr, {
      folder: 'users/profile',
      publid_id: `user_${userId}`,
      overwrite: true
    });

    const user = await User.findByIdAndUpdate(userId, {profilePicture: uploadResult.secure_url}, {new: true}).select("-password");
    res.status(200).json({
      success: true,
      message: "profile image uploaded successfully!",
      data: {
        profileImage: user?.profilePicture
      }
    })
}
 catch (error) {
    console.error("Profile image upload error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload profile image",
    });
  }

}

export const getUserInfo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?._id;
    console.log(userId, "userId");
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const user = await User.findById(userId).select(
      "-password -emailVerificationToken -passwordResetToken"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    console.log(error);
  }
};

export const updateUserInfo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    console.log(req.body,'req.body')
    const updatedUser = await User.findByIdAndUpdate(userId, req.body, {
      new: true,
      runValidators: true,
    }).select("-password");
  
      if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(201).json({
        success: true,
        data: {
            user: updatedUser
        }
    })
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating user",
    });
  }
};

