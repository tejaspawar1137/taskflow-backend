# TaskFlow MongoDB Schemas

## 1. User Schema

```javascript
const UserSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() { return !this.oauthProvider; }
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  avatar: {
    type: String,
    default: null
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  location: {
    type: String,
    default: null
  },
  phone: {
    type: String,
    default: null
  },
  jobTitle: {
    type: String,
    default: null
  },
  department: {
    type: String,
    default: null
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: {
    type: String,
    default: null
  },
  emailVerificationExpires: {
    type: Date,
    default: null
  },
  passwordResetToken: {
    type: String,
    default: null
  },
  passwordResetExpires: {
    type: Date,
    default: null
  },
  oauthProvider: {
    type: String,
    enum: ['google', 'github', null],
    default: null
  },
  oauthProviderId: {
    type: String,
    default: null
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date,
    default: null
  },
  lastLoginAt: {
    type: Date,
    default: null
  },
  lastLoginIp: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notificationPreferences: {
    email: {
      taskAssigned: { type: Boolean, default: true },
      taskUpdated: { type: Boolean, default: true },
      mentioned: { type: Boolean, default: true },
      deadlineReminder: { type: Boolean, default: true },
      digestFrequency: { type: String, enum: ['instant', 'daily', 'weekly'], default: 'instant' }
    },
    push: {
      enabled: { type: Boolean, default: false },
      taskAssigned: { type: Boolean, default: true },
      mentioned: { type: Boolean, default: true }
    },
    inApp: {
      enabled: { type: Boolean, default: true }
    }
  }
}, {
  timestamps: true
});

// Indexes
UserSchema.index({ email: 1 });
UserSchema.index({ oauthProvider: 1, oauthProviderId: 1 });
UserSchema.index({ emailVerificationToken: 1 });
UserSchema.index({ passwordResetToken: 1 });
```

---

## 2. Organization Schema

```javascript
const OrganizationSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    default: null
  },
  logo: {
    type: String,
    default: null
  },
  website: {
    type: String,
    default: null
  },
  industry: {
    type: String,
    default: null
  },
  size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
    default: '1-10'
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  settings: {
    timezone: { type: String, default: 'UTC' },
    dateFormat: { type: String, default: 'MM/DD/YYYY' },
    weekStartsOn: { type: String, enum: ['sunday', 'monday'], default: 'monday' },
    defaultTaskStatus: { type: String, default: 'todo' },
    requireTimeTracking: { type: Boolean, default: false },
    allowGuestAccess: { type: Boolean, default: false }
  },
  branding: {
    primaryColor: { type: String, default: '#6366f1' },
    secondaryColor: { type: String, default: '#8b5cf6' }
  },
  subscription: {
    plan: { type: String, enum: ['free', 'starter', 'professional', 'enterprise'], default: 'free' },
    status: { type: String, enum: ['active', 'past_due', 'cancelled'], default: 'active' },
    currentPeriodStart: { type: Date, default: null },
    currentPeriodEnd: { type: Date, default: null },
    stripeCustomerId: { type: String, default: null },
    stripeSubscriptionId: { type: String, default: null }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
OrganizationSchema.index({ slug: 1 });
OrganizationSchema.index({ owner: 1 });
```

---

## 3. Organization Member Schema

```javascript
const OrganizationMemberSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'developer', 'viewer'],
    default: 'developer'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  invitedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
OrganizationMemberSchema.index({ organization: 1, user: 1 }, { unique: true });
OrganizationMemberSchema.index({ user: 1 });
OrganizationMemberSchema.index({ organization: 1, role: 1 });
```

---

## 4. Invitation Schema

```javascript
const InvitationSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'developer', 'viewer'],
    default: 'developer'
  },
  token: {
    type: String,
    required: true,
    unique: true
  },
  invitedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'expired', 'revoked'],
    default: 'pending'
  },
  expiresAt: {
    type: Date,
    required: true
  },
  acceptedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
InvitationSchema.index({ token: 1 });
InvitationSchema.index({ organization: 1, email: 1 });
InvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

---

## 5. Team Schema

```javascript
const TeamSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: null
  },
  color: {
    type: String,
    default: '#6366f1'
  },
  icon: {
    type: String,
    default: 'users'
  },
  lead: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  members: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  defaultProjects: [{
    type: Schema.Types.ObjectId,
    ref: 'Project'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
TeamSchema.index({ organization: 1 });
TeamSchema.index({ organization: 1, name: 1 }, { unique: true });
TeamSchema.index({ members: 1 });
```

---

## 6. Project Schema

```javascript
const ProjectSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  key: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    default: null
  },
  color: {
    type: String,
    default: '#6366f1'
  },
  icon: {
    type: String,
    default: 'folder'
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lead: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: ['planning', 'in_progress', 'on_hold', 'completed', 'archived'],
    default: 'planning'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public'
  },
  startDate: {
    type: Date,
    default: null
  },
  endDate: {
    type: Date,
    default: null
  },
  budget: {
    estimated: { type: Number, default: 0 },
    spent: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  tags: [{
    type: String,
    trim: true
  }],
  members: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member', 'viewer'],
      default: 'member'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  settings: {
    taskStatuses: [{
      name: { type: String, required: true },
      color: { type: String, default: '#6b7280' },
      order: { type: Number, default: 0 },
      isDefault: { type: Boolean, default: false },
      isFinal: { type: Boolean, default: false }
    }],
    taskTypes: [{
      name: { type: String, required: true },
      icon: { type: String, default: 'circle' },
      color: { type: String, default: '#6b7280' }
    }],
    enableTimeTracking: { type: Boolean, default: true },
    enableComments: { type: Boolean, default: true },
    enableAttachments: { type: Boolean, default: true },
    defaultAssignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    wipLimits: { type: Map, of: Number, default: {} }
  },
  taskCounter: {
    type: Number,
    default: 0
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
ProjectSchema.index({ organization: 1 });
ProjectSchema.index({ organization: 1, key: 1 }, { unique: true });
ProjectSchema.index({ owner: 1 });
ProjectSchema.index({ 'members.user': 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ tags: 1 });
```

---

## 7. Task Schema

```javascript
const TaskSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  taskNumber: {
    type: Number,
    required: true
  },
  taskKey: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: null
  },
  type: {
    type: String,
    enum: ['bug', 'feature', 'enhancement', 'story', 'task', 'subtask', 'epic'],
    default: 'task'
  },
  status: {
    type: String,
    enum: ['backlog', 'todo', 'in_progress', 'in_review', 'testing', 'done', 'cancelled'],
    default: 'todo'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  reporter: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignees: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  watchers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  labels: [{
    name: { type: String, required: true },
    color: { type: String, default: '#6b7280' }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  dueDate: {
    type: Date,
    default: null
  },
  startDate: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  estimation: {
    storyPoints: { type: Number, default: null },
    timeEstimate: { type: Number, default: null }, // in minutes
    originalEstimate: { type: Number, default: null }
  },
  timeTracking: {
    timeSpent: { type: Number, default: 0 }, // in minutes
    timeRemaining: { type: Number, default: null }
  },
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    default: null
  },
  epic: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    default: null
  },
  sprint: {
    type: Schema.Types.ObjectId,
    ref: 'Sprint',
    default: null
  },
  dependencies: {
    blockedBy: [{
      type: Schema.Types.ObjectId,
      ref: 'Task'
    }],
    blocks: [{
      type: Schema.Types.ObjectId,
      ref: 'Task'
    }],
    relatedTo: [{
      type: Schema.Types.ObjectId,
      ref: 'Task'
    }]
  },
  attachments: [{
    name: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  customFields: {
    type: Map,
    of: Schema.Types.Mixed,
    default: {}
  },
  order: {
    type: Number,
    default: 0
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
TaskSchema.index({ project: 1 });
TaskSchema.index({ organization: 1 });
TaskSchema.index({ project: 1, taskNumber: 1 }, { unique: true });
TaskSchema.index({ taskKey: 1 }, { unique: true });
TaskSchema.index({ assignees: 1 });
TaskSchema.index({ reporter: 1 });
TaskSchema.index({ status: 1 });
TaskSchema.index({ priority: 1 });
TaskSchema.index({ type: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ sprint: 1 });
TaskSchema.index({ parent: 1 });
TaskSchema.index({ epic: 1 });
TaskSchema.index({ tags: 1 });
TaskSchema.index({ 'labels.name': 1 });
TaskSchema.index({ createdAt: -1 });
// Text index for search
TaskSchema.index({ title: 'text', description: 'text' });
```

---

## 8. Comment Schema

```javascript
const CommentSchema = new Schema({
  task: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  mentions: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  attachments: [{
    name: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, required: true },
    size: { type: Number, required: true }
  }],
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  resolvedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date,
    default: null
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
CommentSchema.index({ task: 1 });
CommentSchema.index({ author: 1 });
CommentSchema.index({ parent: 1 });
CommentSchema.index({ createdAt: -1 });
```

---

## 9. Time Entry Schema

```javascript
const TimeEntrySchema = new Schema({
  task: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    default: null
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    default: null
  },
  duration: {
    type: Number, // in minutes
    required: true
  },
  isBillable: {
    type: Boolean,
    default: true
  },
  isRunning: {
    type: Boolean,
    default: false
  },
  source: {
    type: String,
    enum: ['manual', 'timer'],
    default: 'manual'
  }
}, {
  timestamps: true
});

// Indexes
TimeEntrySchema.index({ task: 1 });
TimeEntrySchema.index({ project: 1 });
TimeEntrySchema.index({ user: 1 });
TimeEntrySchema.index({ startTime: 1 });
TimeEntrySchema.index({ user: 1, startTime: 1 });
TimeEntrySchema.index({ project: 1, startTime: 1 });
```

---

## 10. Sprint Schema

```javascript
const SprintSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  goal: {
    type: String,
    default: null
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['planned', 'active', 'completed'],
    default: 'planned'
  },
  velocity: {
    planned: { type: Number, default: 0 },
    completed: { type: Number, default: 0 }
  },
  retrospective: {
    whatWentWell: { type: String, default: null },
    whatDidntGoWell: { type: String, default: null },
    actionItems: [{ type: String }]
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
SprintSchema.index({ project: 1 });
SprintSchema.index({ project: 1, status: 1 });
SprintSchema.index({ startDate: 1 });
```

---

## 11. Activity Schema

```javascript
const ActivitySchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  task: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    default: null
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: [
      'created', 'updated', 'deleted', 'archived', 'restored',
      'status_changed', 'priority_changed', 'assigned', 'unassigned',
      'commented', 'attachment_added', 'attachment_removed',
      'due_date_changed', 'sprint_changed', 'label_added', 'label_removed',
      'time_logged', 'mentioned', 'watched', 'unwatched'
    ],
    required: true
  },
  entityType: {
    type: String,
    enum: ['project', 'task', 'comment', 'sprint', 'team', 'user'],
    required: true
  },
  entityId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  changes: {
    field: { type: String, default: null },
    oldValue: { type: Schema.Types.Mixed, default: null },
    newValue: { type: Schema.Types.Mixed, default: null }
  },
  metadata: {
    type: Map,
    of: Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes
ActivitySchema.index({ organization: 1, createdAt: -1 });
ActivitySchema.index({ project: 1, createdAt: -1 });
ActivitySchema.index({ task: 1, createdAt: -1 });
ActivitySchema.index({ user: 1, createdAt: -1 });
ActivitySchema.index({ entityType: 1, entityId: 1 });
// TTL index to auto-delete old activities (optional - 1 year retention)
ActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });
```

---

## 12. Notification Schema

```javascript
const NotificationSchema = new Schema({
  recipient: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'task_assigned', 'task_updated', 'task_completed',
      'mentioned', 'comment_added', 'comment_reply',
      'deadline_reminder', 'deadline_overdue',
      'project_invited', 'team_invited',
      'sprint_started', 'sprint_ended'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  link: {
    type: String,
    default: null
  },
  actor: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  entityType: {
    type: String,
    enum: ['project', 'task', 'comment', 'sprint', 'team'],
    default: null
  },
  entityId: {
    type: Schema.Types.ObjectId,
    default: null
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date,
    default: null
  },
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date,
    default: null
  },
  pushSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
NotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ recipient: 1, createdAt: -1 });
// TTL index to auto-delete old notifications (90 days)
NotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });
```

---

## 13. File Schema

```javascript
const FileSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  task: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    default: null
  },
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  thumbnailUrl: {
    type: String,
    default: null
  },
  storageKey: {
    type: String,
    required: true
  },
  folder: {
    type: String,
    default: '/'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  metadata: {
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    duration: { type: Number, default: null },
    pages: { type: Number, default: null }
  },
  virusScanStatus: {
    type: String,
    enum: ['pending', 'clean', 'infected', 'error'],
    default: 'pending'
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
FileSchema.index({ organization: 1 });
FileSchema.index({ project: 1 });
FileSchema.index({ task: 1 });
FileSchema.index({ uploadedBy: 1 });
FileSchema.index({ storageKey: 1 }, { unique: true });
FileSchema.index({ folder: 1 });
```

---

## 14. Audit Log Schema

```javascript
const AuditLogSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  action: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['auth', 'user', 'organization', 'project', 'task', 'security', 'billing', 'api'],
    required: true
  },
  entityType: {
    type: String,
    default: null
  },
  entityId: {
    type: Schema.Types.ObjectId,
    default: null
  },
  description: {
    type: String,
    required: true
  },
  ipAddress: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  },
  metadata: {
    type: Map,
    of: Schema.Types.Mixed,
    default: {}
  },
  status: {
    type: String,
    enum: ['success', 'failure', 'warning'],
    default: 'success'
  }
}, {
  timestamps: true
});

// Indexes
AuditLogSchema.index({ organization: 1, createdAt: -1 });
AuditLogSchema.index({ user: 1, createdAt: -1 });
AuditLogSchema.index({ category: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1 });
// TTL index for 1 year retention
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });
```

---

## 15. Webhook Schema

```javascript
const WebhookSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    required: true
  },
  secret: {
    type: String,
    required: true
  },
  events: [{
    type: String,
    enum: [
      'task.created', 'task.updated', 'task.deleted', 'task.status_changed',
      'project.created', 'project.updated', 'project.deleted',
      'comment.created', 'comment.deleted',
      'sprint.started', 'sprint.completed',
      'user.invited', 'user.removed'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  headers: {
    type: Map,
    of: String,
    default: {}
  },
  retryPolicy: {
    maxRetries: { type: Number, default: 3 },
    retryInterval: { type: Number, default: 60 } // seconds
  },
  lastTriggeredAt: {
    type: Date,
    default: null
  },
  failureCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
WebhookSchema.index({ organization: 1 });
WebhookSchema.index({ organization: 1, events: 1 });
```

---

## 16. API Key Schema

```javascript
const ApiKeySchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  key: {
    type: String,
    required: true,
    unique: true
  },
  keyPrefix: {
    type: String,
    required: true
  },
  keyHash: {
    type: String,
    required: true
  },
  permissions: [{
    type: String,
    enum: ['read', 'write', 'delete', 'admin']
  }],
  scopes: [{
    type: String,
    enum: ['projects', 'tasks', 'users', 'teams', 'reports', 'files']
  }],
  expiresAt: {
    type: Date,
    default: null
  },
  lastUsedAt: {
    type: Date,
    default: null
  },
  lastUsedIp: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  rateLimit: {
    requestsPerMinute: { type: Number, default: 60 },
    requestsPerDay: { type: Number, default: 10000 }
  }
}, {
  timestamps: true
});

// Indexes
ApiKeySchema.index({ key: 1 });
ApiKeySchema.index({ keyHash: 1 });
ApiKeySchema.index({ organization: 1 });
ApiKeySchema.index({ user: 1 });
```

---

## 17. Session Schema (for Redis or MongoDB)

```javascript
const SessionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  refreshToken: {
    type: String,
    required: true,
    unique: true
  },
  refreshTokenHash: {
    type: String,
    required: true
  },
  deviceInfo: {
    browser: { type: String, default: null },
    os: { type: String, default: null },
    device: { type: String, default: null }
  },
  ipAddress: {
    type: String,
    required: true
  },
  location: {
    country: { type: String, default: null },
    city: { type: String, default: null }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  lastActivityAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
SessionSchema.index({ user: 1 });
SessionSchema.index({ refreshToken: 1 });
SessionSchema.index({ refreshTokenHash: 1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

---

## Relationships Diagram

```
User
  ├── OrganizationMember (many) ──> Organization
  ├── Projects owned (many)
  ├── Tasks assigned (many)
  ├── Comments authored (many)
  ├── TimeEntries (many)
  ├── Notifications (many)
  └── Sessions (many)

Organization
  ├── OrganizationMembers (many) ──> Users
  ├── Teams (many)
  ├── Projects (many)
  ├── Invitations (many)
  ├── Webhooks (many)
  ├── ApiKeys (many)
  └── AuditLogs (many)

Project
  ├── Tasks (many)
  ├── Sprints (many)
  ├── Files (many)
  ├── Activities (many)
  └── Members (many) ──> Users

Task
  ├── Comments (many)
  ├── TimeEntries (many)
  ├── Attachments (embedded)
  ├── Dependencies (self-referential)
  ├── Parent Task (self-referential)
  ├── Subtasks (self-referential)
  └── Epic (self-referential)
```

---

## Notes

1. **Indexing Strategy**: Compound indexes are created for common query patterns
2. **TTL Indexes**: Used for automatic cleanup of sessions, notifications, and audit logs
3. **Text Indexes**: Enabled on Task for full-text search
4. **Soft Deletes**: `isDeleted` and `isArchived` flags used instead of hard deletes
5. **Denormalization**: Some data is duplicated (e.g., `organization` in Task) for query performance
6. **Embedded vs Referenced**: Small, bounded arrays are embedded; large collections are referenced
