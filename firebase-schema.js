// Firebase Setup Script for Mission Control
// Complete project management system (like Linear)
// Created by Kori Willis - August 23, 2025

// Run this in Firebase Console or with Firebase Admin SDK

// COLLECTIONS SCHEMA FOR PROJECT MANAGEMENT

// 1. projects collection
{
  id: string,              // Auto-generated
  name: string,            // "Mission Control", "FLY", "DOT", etc.
  description: string,
  status: 'active' | 'archived' | 'completed',
  color: string,           // Hex color for UI
  icon: string,            // Icon identifier
  lead: string,            // Agent ID of project lead
  team: string[],          // Array of agent IDs
  createdAt: timestamp,
  updatedAt: timestamp,
  startDate: timestamp,
  targetDate: timestamp,
  completedAt: timestamp   // When marked complete
}

// 2. tasks collection (enhanced for kanban)
{
  id: string,              // Auto-generated
  title: string,
  description: string,
  assignee: string,        // Agent ID
  status: 'backlog' | 'todo' | 'inprogress' | 'review' | 'done',
  priority: 'critical' | 'high' | 'medium' | 'low',
  projectId: string,       // Reference to project
  labels: string[],        // Tags like "bug", "feature", "documentation"
  dueDate: timestamp,
  estimate: number,        // Story points or hours
  
  // Tracking
  createdAt: timestamp,
  updatedAt: timestamp,
  completedAt: timestamp,
  createdBy: string,       // Who created this task
  
  // Dependencies
  blockedBy: string[],     // Task IDs that block this
  blocks: string[],        // Task IDs this blocks
  
  // Subtasks
  parentId: string,        // Parent task ID if subtask
  subtasks: string[],      // Child task IDs
  
  // Comments count for UI
  commentCount: number,
  
  // Attachments
  attachments: [{
    name: string,
    url: string,
    type: string,
    size: number,
    uploadedAt: timestamp
  }]
}

// 3. comments collection
{
  id: string,
  taskId: string,          // Task this comment belongs to
  authorId: string,        // Agent ID who wrote comment
  content: string,         // Markdown supported
  createdAt: timestamp,
  updatedAt: timestamp,
  edited: boolean,
  
  // Mentions
  mentions: string[],      // Agent IDs mentioned
  
  // Reactions
  reactions: {
    [emoji]: string[]      // Agent IDs who reacted
  }
}

// 4. sprints collection
{
  id: string,
  name: string,            // "Sprint 23", "Week of Aug 19"
  projectId: string,
  startDate: timestamp,
  endDate: timestamp,
  status: 'planning' | 'active' | 'completed',
  goals: string[],
  taskIds: string[],       // Tasks in this sprint
  velocity: number,        // Completed story points
  plannedVelocity: number,
  createdAt: timestamp,
  completedAt: timestamp
}

// 5. boards collection (custom views)
{
  id: string,
  name: string,            // "Engineering Board", "Bug Tracker"
  projectId: string,
  type: 'kanban' | 'list' | 'calendar' | 'timeline',
  
  // Column configuration for kanban
  columns: [{
    id: string,
    name: string,
    status: string,        // Maps to task status
    limit: number,         // WIP limit
    color: string
  }],
  
  // Filters
  filters: {
    assignees: string[],
    labels: string[],
    priorities: string[],
    projects: string[]
  },
  
  // Sorting
  sortBy: 'priority' | 'dueDate' | 'created' | 'updated',
  sortOrder: 'asc' | 'desc',
  
  createdBy: string,
  isDefault: boolean,
  createdAt: timestamp
}

// 6. activity collection (audit log)
{
  id: string,
  type: 'task_created' | 'task_updated' | 'task_completed' | 'comment_added' | 'status_changed' | 'assignee_changed',
  entityType: 'task' | 'project' | 'comment' | 'sprint',
  entityId: string,
  
  // What changed
  changes: {
    field: string,
    oldValue: any,
    newValue: any
  }[],
  
  // Who and when
  actorId: string,         // Agent who made the change
  timestamp: timestamp,
  
  // Context
  projectId: string,
  taskId: string,          // If relevant
  
  // For feed
  summary: string          // Human-readable summary
}

// 7. notifications collection
{
  id: string,
  recipientId: string,     // Agent ID
  type: 'mention' | 'assigned' | 'comment' | 'status_change' | 'due_soon',
  
  // What triggered this
  sourceType: 'task' | 'comment' | 'project',
  sourceId: string,
  
  // Content
  title: string,
  message: string,
  actionUrl: string,       // Link to the relevant item
  
  // Status
  read: boolean,
  readAt: timestamp,
  createdAt: timestamp,
  
  // Priority
  priority: 'high' | 'normal' | 'low'
}

// 8. agents collection (extended)
{
  id: string,              // 'fred', 'milo', 'kori', etc.
  name: string,            // Full name
  role: string,            // Job title
  email: string,
  avatar: string,          // Avatar URL/path
  model: string,           // OpenRouter model ID
  
  // Availability
  status: 'active' | 'busy' | 'away' | 'offline',
  statusMessage: string,
  
  // Capacity
  capacity: number,        // Story points per sprint
  currentLoad: number,     // Current story points assigned
  
  // Preferences
  notifications: {
    mentions: boolean,
    assignments: boolean,
    updates: boolean,
    daily_digest: boolean
  },
  
  // Stats
  tasksCompleted: number,
  averageVelocity: number,
  
  createdAt: timestamp,
  lastActive: timestamp
}

// 9. labels collection
{
  id: string,
  name: string,            // "bug", "feature", "urgent"
  color: string,           // Hex color
  description: string,
  projectId: string,       // null for global labels
  usageCount: number,      // How many tasks use this
  createdBy: string,
  createdAt: timestamp
}

// 10. templates collection (task templates)
{
  id: string,
  name: string,            // "Bug Report", "Feature Request"
  description: string,
  
  // Default values
  defaultTitle: string,
  defaultDescription: string,
  defaultLabels: string[],
  defaultPriority: string,
  
  // Checklist items
  checklist: string[],
  
  // Custom fields
  customFields: [{
    name: string,
    type: 'text' | 'number' | 'date' | 'select',
    required: boolean,
    options: string[]      // For select type
  }],
  
  projectId: string,       // null for global templates
  createdBy: string,
  createdAt: timestamp
}

// FIREBASE SECURITY RULES

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all authenticated reads for now
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Specific rules for production
    match /tasks/{taskId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null && 
        request.auth.uid == resource.data.createdBy;
    }
    
    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
      allow delete: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
    }
    
    match /notifications/{notificationId} {
      allow read: if request.auth != null && 
        request.auth.uid == resource.data.recipientId;
      allow update: if request.auth != null && 
        request.auth.uid == resource.data.recipientId;
    }
  }
}

// INDEXES NEEDED (create in Firebase Console)

// 1. Tasks by project and status
// Collection: tasks
// Fields: projectId (Ascending), status (Ascending), priority (Descending)

// 2. Tasks by assignee and status  
// Collection: tasks
// Fields: assignee (Ascending), status (Ascending), dueDate (Ascending)

// 3. Activities by project and time
// Collection: activity
// Fields: projectId (Ascending), timestamp (Descending)

// 4. Comments by task
// Collection: comments
// Fields: taskId (Ascending), createdAt (Ascending)

// 5. Notifications by recipient
// Collection: notifications
// Fields: recipientId (Ascending), read (Ascending), createdAt (Descending)
