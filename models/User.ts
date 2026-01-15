// models/User.ts
import mongoose, { Document, Model, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Interface for User document
export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  profilePicture?: string;
  role: 'admin' | 'manager' | 'developer' | 'viewer';
  timezone: string;
  country: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  oauthProvider?: 'google' | 'github' | null;
  oauthProviderId?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  passwordChangedAt?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  notificationPreferences: {
    email: {
      taskAssigned: boolean;
      mentions: boolean;
      taskUpdates: boolean;
      deadlineReminders: boolean;
      digestFrequency: 'realtime' | 'daily' | 'weekly' | 'none';
    };
    inApp: {
      taskAssigned: boolean;
      mentions: boolean;
      taskUpdates: boolean;
      deadlineReminders: boolean;
    };
    push: {
      enabled: boolean;
      taskAssigned: boolean;
      mentions: boolean;
    };
  };
  organization?: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  
  // Virtual properties
  isLocked: boolean;
  
  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  incLoginAttempts(): Promise<any>;
  resetLoginAttempts(): Promise<any>;
  createEmailVerificationToken(): string;
  createPasswordResetToken(): string;
  changedPasswordAfter(JWTTimestamp: number): boolean;
}

// Interface for User Model (static methods)
interface IUserModel extends Model<IUser> {
  // Add any static methods here if needed
}

const userSchema = new Schema<IUser, IUserModel>({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
   
    minlength: [8, 'Password must be at least 8 characters'],
    select: false 
  },
  profilePicture: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'developer', 'viewer'],
    default: 'developer'
  },
  country: {
    type: String,
    default: "India",
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  
  // OAuth fields
  oauthProvider: {
    type: String,
    enum: ['google', 'github', null],
    default: null
  },
  oauthProviderId: {
    type: String,
    default: null
  },
  
  // Security fields
  passwordResetToken: String,
  passwordResetExpires: Date,
  passwordChangedAt: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  
  // Notification preferences
  notificationPreferences: {
    email: {
      taskAssigned: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true },
      taskUpdates: { type: Boolean, default: true },
      deadlineReminders: { type: Boolean, default: true },
      digestFrequency: { 
        type: String, 
        enum: ['realtime', 'daily', 'weekly', 'none'], 
        default: 'realtime' 
      }
    },
    inApp: {
      taskAssigned: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true },
      taskUpdates: { type: Boolean, default: true },
      deadlineReminders: { type: Boolean, default: true }
    },
    push: {
      enabled: { type: Boolean, default: false },
      taskAssigned: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true }
    }
  },
  
  // Organization reference
  
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
// userSchema.index({ email: 1 });
// userSchema.index({ organization: 1 });
// userSchema.index({ oauthProvider: 1, oauthProviderId: 1 });

// Virtual for account locked status
// userSchema.virtual('isLocked').get(function(this: IUser): boolean {
//   // return !!(this.lockUntil && this.lockUntil > new Date());
// });

// // Pre-save middleware to hash password
// userSchema.pre('save', async function(this: IUser, next) {
//   // Only hash password if it's modified or new
//   if (!this.isModified('password')) return next();
  
//   if (!this.password) return next();
  
//   // Validate password strength
//   const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
//   if (!passwordRegex.test(this.password)) {
//     throw new Error('Password must contain at least 1 uppercase letter, 1 number, and 1 special character');
//   }
  
//   // Hash password with cost of 12
//   this.password = await bcrypt.hash(this.password, 12);
  
//   // Set passwordChangedAt if password is being modified (not for new users)
//   if (!this.isNew) {
//     this.passwordChangedAt = new Date(Date.now() - 1000); // Subtract 1s to ensure JWT is created after password change
//   }
  
//   next();
// });

// Method to compare password
userSchema.methods.comparePassword = async function(this: IUser, candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to handle failed login attempts
userSchema.methods.incLoginAttempts = async function(this: IUser) {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < new Date()) {
    return await this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }
  
  const updates: any = { $inc: { loginAttempts: 1 } };
  
  const maxAttempts = 5;
  const lockTime = 30 * 60 * 1000; // 30 minutes
  
  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked) {
    updates.$set = { lockUntil: new Date(Date.now() + lockTime) };
  }
  
  return await this.updateOne(updates);
};

// Method to reset login attempts on successful login
userSchema.methods.resetLoginAttempts = async function(this: IUser) {
  return await this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

// Method to generate email verification token
userSchema.methods.createEmailVerificationToken = function(this: IUser): string {
  const verificationToken = crypto.randomBytes(32).toString('hex');
  
  this.emailVerificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');
  
  this.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  
  return verificationToken;
};

// Method to generate password reset token
userSchema.methods.createPasswordResetToken = function(this: IUser): string {
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  this.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  
  return resetToken;
};

// Method to check if password was changed after JWT was issued
userSchema.methods.changedPasswordAfter = function(this: IUser, JWTTimestamp: number): boolean {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt((this.passwordChangedAt.getTime() / 1000).toString(), 10);
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

const User = mongoose.model<IUser, IUserModel>('User', userSchema);

export default User;