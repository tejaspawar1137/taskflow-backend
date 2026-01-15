import { Request, Response, NextFunction } from "express";
import User, { IUser } from "../models/User";
import * as bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }
  return jwt.sign(
    {
      id: userId,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    } as SignOptions
  );
};
const sendTokenResponse = (user: IUser, statusCode: number, res: Response) => {
  const token = generateToken(user._id.toString());

  // Remove password from output
  const userObject = user.toObject();
  delete userObject.password;

  res.status(statusCode).json({
    success: true,
    token,
    data: {
      user: userObject,
    },
  });
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      timezone,
      organization,
    } = req.body;
  console.log(req.body,'body')
    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      res.status(400).json({
        success: false,
        message:
          "Please provide all required fields: firstName, lastName, email, and password",
      });
      return;
    }

    // Check if user already exists
// Check if user already exists
const existingUser = await User.findOne({ email: email.toLowerCase() });
console.log('Existing user check:', existingUser); // ADD THIS
if (existingUser) {
  res.status(400).json({
    success: false,
    message: "User with this email already exists",
  });
  return;
}

    // // Validate password strength
    // const passwordRegex =
    //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    // if (!passwordRegex.test(password)) {
    //   res.status(400).json({
    //     success: false,
    //     message:
    //       "Password must be at least 8 characters and contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character",
    //   });
    //   return;
    // }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || "developer",
      timezone: timezone || "UTC",
      organization: organization || null,
      isEmailVerified: false,
      isActive: true,
    });
  console.log(user,'user')
    // Generate email verification token
    // const verificationToken = user.createEmailVerificationToken();
    await user.save();
console.log(user,'user')
    // TODO: Send verification email here
    // await sendVerificationEmail(user.email, verificationToken);

    // Send response with token
    res.status(200).json(user)
  } catch (error: any) {
    console.error("Register error:", error);

    // Handle duplicate key error
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
      return;
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(
        (err: any) => err.message
      );
      res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;
    console.log("api hit");
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    console.log(user, "user");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    if (user.isLocked) {
      res.status(423).json({
        success: false,
        message:
          "Account is temporarily locked due to too many failed login attempts. Please try again later.",
      });
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact support.",
      });
      return;
    }

    if (user.oauthProvider && !user.password) {
      res.status(400).json({
        success: false,
        message: `This account is linked with ${user.oauthProvider}. Please use ${user.oauthProvider} to sign in.`,
      });
      return;
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      await user.incLoginAttempts();
      res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
      return;
    }
    const freshUser = await User.findById(user?._id);
    if (!freshUser) {
      res.status(500).json({
        success: false,
        message: "Error retrieving user data",
      });
      return;
    }

    sendTokenResponse(freshUser, 200, res);
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};



