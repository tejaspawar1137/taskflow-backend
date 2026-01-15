# TaskFlow API Endpoints

Complete list of REST API endpoints required for the TaskFlow project management application.

---

## Authentication & Sessions

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh-token
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
POST   /api/auth/resend-verification
GET    /api/auth/me
PUT    /api/auth/change-password
POST   /api/auth/oauth/google
POST   /api/auth/oauth/github
DELETE /api/auth/sessions/:sessionId
GET    /api/auth/sessions
```

---

## Users

```
GET    /api/users
GET    /api/users/:id
PUT    /api/users/:id
DELETE /api/users/:id
GET    /api/users/:id/avatar
PUT    /api/users/:id/avatar
DELETE /api/users/:id/avatar
GET    /api/users/:id/tasks
GET    /api/users/:id/projects
GET    /api/users/:id/activity
GET    /api/users/:id/notifications
PUT    /api/users/:id/preferences
GET    /api/users/:id/time-entries
GET    /api/users/:id/stats
GET    /api/users/search
```

---

## Organizations

```
GET    /api/organizations
GET    /api/organizations/:id
POST   /api/organizations
PUT    /api/organizations/:id
DELETE /api/organizations/:id
GET    /api/organizations/:id/members
POST   /api/organizations/:id/members
PUT    /api/organizations/:id/members/:userId
DELETE /api/organizations/:id/members/:userId
GET    /api/organizations/:id/projects
GET    /api/organizations/:id/teams
GET    /api/organizations/:id/activity
GET    /api/organizations/:id/stats
GET    /api/organizations/:id/billing
PUT    /api/organizations/:id/billing
GET    /api/organizations/:id/settings
PUT    /api/organizations/:id/settings
POST   /api/organizations/:id/invite
DELETE /api/organizations/:id/invite/:inviteId
GET    /api/organizations/:id/invites
```

---

## Projects

```
GET    /api/projects // get all projects done 
GET    /api/projects/:id // get project done 
POST   /api/projects // create project done
PUT    /api/projects/:id // done 
DELETE /api/projects/:id // done 
GET    /api/projects/:id/tasks
POST   /api/projects/:id/tasks
GET    /api/projects/:id/members
POST   /api/projects/:id/members
PUT    /api/projects/:id/members/:userId
DELETE /api/projects/:id/members/:userId
GET    /api/projects/:id/activity
GET    /api/projects/:id/progress
GET    /api/projects/:id/stats
GET    /api/projects/:id/sprints
GET    /api/projects/:id/files
POST   /api/projects/:id/files
GET    /api/projects/:id/labels
POST   /api/projects/:id/labels
PUT    /api/projects/:id/labels/:labelId
DELETE /api/projects/:id/labels/:labelId
GET    /api/projects/:id/milestones
POST   /api/projects/:id/milestones
PUT    /api/projects/:id/settings
GET    /api/projects/:id/board
PUT    /api/projects/:id/board/columns
GET    /api/projects/:id/reports
POST   /api/projects/:id/archive
POST   /api/projects/:id/unarchive
POST   /api/projects/:id/duplicate
GET    /api/projects/stats
GET    /api/projects/recent
GET    /api/projects/archived
```

---

## Tasks

```
GET    /api/tasks
GET    /api/tasks/:id
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id
PATCH  /api/tasks/:id/status
PATCH  /api/tasks/:id/priority
PATCH  /api/tasks/:id/assignee
GET    /api/tasks/:id/comments
POST   /api/tasks/:id/comments
PUT    /api/tasks/:id/comments/:commentId
DELETE /api/tasks/:id/comments/:commentId
GET    /api/tasks/:id/attachments
POST   /api/tasks/:id/attachments
DELETE /api/tasks/:id/attachments/:attachmentId
GET    /api/tasks/:id/activity
GET    /api/tasks/:id/time-entries
POST   /api/tasks/:id/time-entries
GET    /api/tasks/:id/subtasks
POST   /api/tasks/:id/subtasks
PUT    /api/tasks/:id/subtasks/:subtaskId
DELETE /api/tasks/:id/subtasks/:subtaskId
GET    /api/tasks/:id/linked-tasks
POST   /api/tasks/:id/linked-tasks
DELETE /api/tasks/:id/linked-tasks/:linkedTaskId
POST   /api/tasks/:id/watchers
DELETE /api/tasks/:id/watchers/:userId
GET    /api/tasks/:id/watchers
POST   /api/tasks/:id/labels
DELETE /api/tasks/:id/labels/:labelId
POST   /api/tasks/:id/move
POST   /api/tasks/:id/duplicate
GET    /api/tasks/:id/history
GET    /api/tasks/search
GET    /api/tasks/my-tasks
GET    /api/tasks/assigned-to-me
GET    /api/tasks/created-by-me
GET    /api/tasks/watching
GET    /api/tasks/overdue
GET    /api/tasks/due-today
GET    /api/tasks/due-this-week
POST   /api/tasks/bulk-update
POST   /api/tasks/bulk-delete
POST   /api/tasks/bulk-move
```

---

## Comments

```
GET    /api/comments/:id
PUT    /api/comments/:id
DELETE /api/comments/:id
POST   /api/comments/:id/reactions
DELETE /api/comments/:id/reactions/:reactionId
GET    /api/comments/:id/replies
POST   /api/comments/:id/replies
```

---

## Teams

```
GET    /api/teams
GET    /api/teams/:id
POST   /api/teams
PUT    /api/teams/:id
DELETE /api/teams/:id
GET    /api/teams/:id/members
POST   /api/teams/:id/members
PUT    /api/teams/:id/members/:userId
DELETE /api/teams/:id/members/:userId
GET    /api/teams/:id/projects
POST   /api/teams/:id/projects
DELETE /api/teams/:id/projects/:projectId
GET    /api/teams/:id/activity
GET    /api/teams/:id/stats
```

---

## Sprints

```
GET    /api/sprints
GET    /api/sprints/:id
POST   /api/sprints
PUT    /api/sprints/:id
DELETE /api/sprints/:id
GET    /api/sprints/:id/tasks
POST   /api/sprints/:id/tasks
DELETE /api/sprints/:id/tasks/:taskId
POST   /api/sprints/:id/start
POST   /api/sprints/:id/complete
GET    /api/sprints/:id/burndown
GET    /api/sprints/:id/velocity
GET    /api/sprints/:id/report
GET    /api/sprints/active
GET    /api/sprints/backlog
```

---

## Time Tracking

```
GET    /api/time-entries
GET    /api/time-entries/:id
POST   /api/time-entries
PUT    /api/time-entries/:id
DELETE /api/time-entries/:id
POST   /api/time-entries/start
POST   /api/time-entries/stop
GET    /api/time-entries/running
GET    /api/time-entries/report
GET    /api/time-entries/export
GET    /api/time-entries/by-project/:projectId
GET    /api/time-entries/by-user/:userId
GET    /api/time-entries/by-date-range
```

---

## Notifications

```
GET    /api/notifications
GET    /api/notifications/:id
PUT    /api/notifications/:id/read
PUT    /api/notifications/read-all
DELETE /api/notifications/:id
DELETE /api/notifications/clear-all
GET    /api/notifications/unread-count
GET    /api/notifications/preferences
PUT    /api/notifications/preferences
```

---

## Files & Attachments

```
GET    /api/files
GET    /api/files/:id
POST   /api/files/upload
DELETE /api/files/:id
GET    /api/files/:id/download
GET    /api/files/:id/preview
PUT    /api/files/:id/rename
POST   /api/files/:id/move
GET    /api/files/by-project/:projectId
GET    /api/files/by-task/:taskId
GET    /api/files/recent
GET    /api/files/storage-usage
```

---

## Activity & Audit Logs

```
GET    /api/activities
GET    /api/activities/:id
GET    /api/activities/by-project/:projectId
GET    /api/activities/by-task/:taskId
GET    /api/activities/by-user/:userId
GET    /api/activities/by-organization/:orgId
GET    /api/activities/feed
GET    /api/audit-logs
GET    /api/audit-logs/:id
GET    /api/audit-logs/export
```

---

## Reports & Analytics

```
GET    /api/reports/overview
GET    /api/reports/tasks-summary
GET    /api/reports/team-performance
GET    /api/reports/project-progress
GET    /api/reports/time-tracking
GET    /api/reports/burndown/:sprintId
GET    /api/reports/velocity
GET    /api/reports/workload
GET    /api/reports/custom
POST   /api/reports/generate
GET    /api/reports/export/:format
GET    /api/analytics/dashboard
GET    /api/analytics/trends
GET    /api/analytics/productivity
```

---

## Labels & Tags

```
GET    /api/labels
GET    /api/labels/:id
POST   /api/labels
PUT    /api/labels/:id
DELETE /api/labels/:id
GET    /api/labels/:id/tasks
```

---

## Milestones

```
GET    /api/milestones
GET    /api/milestones/:id
POST   /api/milestones
PUT    /api/milestones/:id
DELETE /api/milestones/:id
GET    /api/milestones/:id/tasks
POST   /api/milestones/:id/tasks
DELETE /api/milestones/:id/tasks/:taskId
GET    /api/milestones/:id/progress
```

---

## Invitations

```
GET    /api/invitations
GET    /api/invitations/:id
POST   /api/invitations
DELETE /api/invitations/:id
POST   /api/invitations/:id/accept
POST   /api/invitations/:id/decline
POST   /api/invitations/:id/resend
GET    /api/invitations/pending
```

---

## Webhooks

```
GET    /api/webhooks
GET    /api/webhooks/:id
POST   /api/webhooks
PUT    /api/webhooks/:id
DELETE /api/webhooks/:id
POST   /api/webhooks/:id/test
GET    /api/webhooks/:id/deliveries
POST   /api/webhooks/:id/redeliver/:deliveryId
GET    /api/webhooks/events
```

---

## API Keys

```
GET    /api/api-keys
GET    /api/api-keys/:id
POST   /api/api-keys
PUT    /api/api-keys/:id
DELETE /api/api-keys/:id
POST   /api/api-keys/:id/regenerate
GET    /api/api-keys/:id/usage
```

---

## Search

```
GET    /api/search
GET    /api/search/tasks
GET    /api/search/projects
GET    /api/search/users
GET    /api/search/files
GET    /api/search/comments
GET    /api/search/suggestions
GET    /api/search/recent
```

---

## Settings

```
GET    /api/settings
PUT    /api/settings
GET    /api/settings/integrations
POST   /api/settings/integrations/:provider
DELETE /api/settings/integrations/:provider
GET    /api/settings/export
POST   /api/settings/import
```

---

## Health & System

```
GET    /api/health
GET    /api/health/db
GET    /api/health/cache
GET    /api/version
GET    /api/status
```

---

## Summary

| Category           | Endpoints Count |
|--------------------|-----------------|
| Authentication     | 14              |
| Users              | 17              |
| Organizations      | 19              |
| Projects           | 31              |
| Tasks              | 41              |
| Comments           | 7               |
| Teams              | 13              |
| Sprints            | 14              |
| Time Tracking      | 14              |
| Notifications      | 10              |
| Files              | 13              |
| Activity & Audit   | 11              |
| Reports & Analytics| 14              |
| Labels             | 6               |
| Milestones         | 9               |
| Invitations        | 8               |
| Webhooks           | 9               |
| API Keys           | 7               |
| Search             | 8               |
| Settings           | 7               |
| Health & System    | 5               |
| **Total**          | **~267**        |

---

## Notes

- All endpoints should support proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)
- List endpoints should support pagination (`?page=1&limit=20`)
- List endpoints should support filtering (`?status=active&priority=high`)
- List endpoints should support sorting (`?sort=createdAt&order=desc`)
- All mutating endpoints should be idempotent where applicable
- Authentication required for all endpoints except `/api/auth/login`, `/api/auth/register`, `/api/health`
