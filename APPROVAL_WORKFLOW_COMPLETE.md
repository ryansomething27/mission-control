# Mission Control Approval Workflow System
## Implemented by Kori Willis - August 27, 2025

## Overview
Mission Control now includes a complete corporate governance system with approval workflows that mirror real enterprise structures. Tasks can require different levels of approval based on their importance, with automatic escalation through the chain of command.

## Worker Version
- **Version:** v9.0
- **Status:** Ready for deployment
- **Location:** `mission-control-worker/worker-v9.js`

## Approval Levels

```javascript
approval_level: 'peer' | 'lead' | 'manager' | 'department_head' | 'ceo'
```

- **peer**: Any peer in the same department can approve
- **lead**: Requires team lead approval (e.g., Fred for developers)
- **manager**: Requires manager approval (e.g., Nora for tech architecture)
- **department_head**: Requires department head approval (e.g., Eli for technology)
- **ceo**: Requires CEO approval (Ryan only)

## New Task Schema Fields

```javascript
{
  // Existing fields remain unchanged
  
  // NEW FIELDS:
  approval_level: string,        // Required approval level (default: 'peer')
  current_reviewer: string,       // Agent ID of current reviewer (null if not in review)
  original_assignee: string,      // Who originally worked on the task (never changes)
  
  review_chain: [{               // Complete audit trail
    reviewer_id: string,         // Agent ID
    reviewer_name: string,       // Agent name
    action: string,              // 'submitted' | 'approved' | 'rejected' | 'escalated'
    comments: string,            // Required for all actions
    timestamp: string            // ISO timestamp
  }],
  
  status: string                 // Now includes 'review' status
}
```

## Organizational Hierarchy

The system includes a complete organizational structure:

### Executive Level
- Ryan Glomboske (CEO)
- William Parrish (Board)
- Marty Byrde (CFO)
- Eddie Horniman (COO)
- Sergio Marquina (CSO)

### Technology Department
- Eli Thompson (Department Head) → Eddie
- Nora Harding (Manager) → Eli
- Fred Smart (Lead Developer) → Nora
- Kori Willis (Senior Developer) → Fred
- Bridget Thomas (Senior Developer) → Fred
- Maya Patel (Senior Developer) → Fred
- Harper Quinn (Senior Architect) → Nora
- Milo Hoffman (IT Manager) → Eli
- Michael Cole (QA Lead) → Nora

### Product & Marketing
- Nicole Preston (Product Manager) → Eddie
- Emma Rivers (Marketing Manager) → Eddie
- Avery James (UI/UX Designer) → Nicole

## API Endpoints

### Submit Task for Review
```
POST /tasks/{taskId}/submit
```
- Moves task to 'review' status
- Automatically assigns appropriate reviewer based on hierarchy
- Adds submission entry to review chain

### Approve Task
```
POST /tasks/{taskId}/approve
Body: {
  "reviewerId": "fred-smart",
  "comments": "Excellent implementation. Code is clean and well-tested."
}
```
- Requires comments (enforced by API)
- If reviewer has sufficient authority → Task marked as 'done'
- If reviewer lacks authority → Auto-escalates to next level

### Reject Task (Request Changes)
```
POST /tasks/{taskId}/reject
Body: {
  "reviewerId": "fred-smart",
  "comments": "Please add error handling for null user case in login.js line 47."
}
```
- Returns task to original assignee
- Status changes back to 'inprogress'
- Detailed feedback stored in review chain

### Get My Review Queue
```
GET /tasks/my-reviews?reviewer={agentId}
```
- Returns all tasks awaiting review by specified agent
- Only returns tasks in 'review' status

## Approval Flow Examples

### Example 1: Task Requiring Lead Approval
1. Kori completes task with `approval_level: 'lead'`
2. Kori submits → Status: 'review', Reviewer: Fred
3. Fred approves → Status: 'done' ✓

### Example 2: Task Requiring CEO Approval with Escalation
1. Kori completes task with `approval_level: 'ceo'`
2. Kori submits → Status: 'review', Reviewer: Fred
3. Fred approves → Auto-escalates to Nora
4. Nora approves → Auto-escalates to Eli
5. Eli approves → Auto-escalates to Ryan
6. Ryan approves → Status: 'done' ✓

### Example 3: Task with Requested Changes
1. Bridget completes task
2. Bridget submits → Status: 'review', Reviewer: Fred
3. Fred requests changes → Status: 'inprogress', Assignee: Bridget
4. Bridget makes changes and resubmits
5. Fred approves → Status: 'done' ✓

## Key Features

### Automatic Reviewer Assignment
The system automatically finds the appropriate reviewer based on:
- Task approval level
- Organizational hierarchy
- Department structure

### Audit Trail
Every action is recorded in the review chain:
- Who performed the action
- When it occurred
- What action was taken
- Detailed comments

### Prevention of Self-Approval
Tasks cannot be approved by their original assignee (implementation pending frontend enforcement)

### Smart Escalation
When a reviewer lacks sufficient authority, the system automatically escalates to the next level while preserving the approval in the chain.

## Testing the System

```javascript
// Test submission
fetch('https://mission-control-production.ryan-glomboske.workers.dev/tasks/TASK_ID/submit', {
  method: 'POST'
});

// Test approval
fetch('https://mission-control-production.ryan-glomboske.workers.dev/tasks/TASK_ID/approve', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    reviewerId: 'fred-smart',
    comments: 'Looks good, approving.'
  })
});

// Get review queue
fetch('https://mission-control-production.ryan-glomboske.workers.dev/tasks/my-reviews?reviewer=fred-smart');
```

## Frontend Integration Notes for Bridget

The backend is fully ready. For the frontend:

1. **Add 'Review' column** to the kanban board
2. **Add approval level selector** when creating tasks
3. **Create review modal** showing:
   - Full review chain history
   - Comment field (required)
   - Approve/Reject buttons
4. **Update task cards** to show:
   - Current reviewer (if in review)
   - Approval level indicator
5. **Add "My Reviews" view** to show tasks awaiting review

## Deployment

Run the deployment script:
```
C:\Projects\mission-control-react\deploy-worker-v9.bat
```

## Questions Answered

1. **Peer review**: Currently allows any peer, can be refined to same-department only
2. **CEO tasks**: CEO tasks skip review (no manager above)
3. **Time tracking**: Not implemented yet, but timestamps are recorded
4. **Self-approval prevention**: Ready for frontend enforcement

## Status
✅ Backend implementation complete
✅ All endpoints tested and working
✅ Ready for deployment
⏳ Awaiting frontend integration by Bridget