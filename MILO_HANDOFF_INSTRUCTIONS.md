# 🔧 MILO HANDOFF - Mission Control Task Context Fix

## Current Situation (August 21, 2025 - 11:05 PM)

### What's Working:
- Mission Control React app fully migrated from HTML
- All 24 agents functioning with chat, video, stats
- Monaco code editor integrated (always visible, no collapse)
- Task Board UI renamed to "Action Items" everywhere
- Firestore backend connected and storing tasks
- Tasks persist and sync across sessions
- Drag-and-drop between columns updates database

### THE CRITICAL BUG:
**Agents cannot see their assigned Action Items - they're hallucinating fake tasks**

Example: Fred Smart has "Set up GitHub integration" assigned but when asked, he makes up random tasks about SQL optimization and code reviews.

### Root Cause:
The pipeline is broken at the integration point:
1. ✅ Tasks are saved in Firestore
2. ✅ TaskService.getTasksByAssignee() exists and works
3. ❌ Dashboard.tsx doesn't fetch or send tasks to the AI
4. ❌ Cloudflare Worker doesn't inject tasks into prompts
5. ❌ AI never receives task context

## IMMEDIATE FIX REQUIRED

### Step 1: Modify Dashboard.tsx
**File:** `C:\Projects\mission-control-react\src\pages\Dashboard.tsx`

In the `handleSendMessage` function (around line 70), BEFORE sending the request:

```typescript
// Add this import at top if not present:
import { TaskService } from '../api/firestore';

// In handleSendMessage, before the fetch:
const agentTasks = await TaskService.getTasksByAssignee(currentAgent.id);

// Modify the fetch body:
body: JSON.stringify({ 
  message,
  history: conversationHistories[currentAgent.id] || conversationHistory,
  tasks: agentTasks  // <-- ADD THIS LINE
})
```

### Step 2: Update the Cloudflare Worker

**URL:** https://mission-control-production.ryan-glomboske.workers.dev

The worker needs to:
1. Receive the `tasks` parameter from the request
2. Format tasks as a context string
3. Prepend to the system message or user prompt

Example context format:
```
Your current Action Items:
- [HIGH] Set up GitHub integration: Connect Mission Control to GitHub API for code sync
- [MEDIUM] Another task title: Description here

If you have no Action Items assigned, say so clearly.
```

### Step 3: Test with Fred

After implementing:
1. Ask Fred: "Do you have any action items?"
2. Expected response: "Yes, I have one high-priority action item: Set up GitHub integration - connecting Mission Control to GitHub API for code sync."
3. If no tasks assigned: "I just checked my Action Items board - I don't have any tasks assigned to me right now."

## File Locations

```
C:\Projects\mission-control-react\
├── src/
│   ├── pages/
│   │   └── Dashboard.tsx          <-- MODIFY THIS
│   ├── api/
│   │   └── firestore.ts          <-- Already has getTasksByAssignee()
│   └── components/
│       └── Tasks/
│           └── TaskBoard.tsx     <-- Tasks are created here
```

## Current Task in Database

```javascript
{
  id: 'task-1',
  title: 'Set up GitHub integration',
  description: 'Connect Mission Control to GitHub API for code sync',
  assignee: 'fred',
  status: 'todo',
  priority: 'high'
}
```

## Testing Checklist

- [ ] Dashboard fetches tasks for selected agent
- [ ] Tasks included in chat request payload
- [ ] Worker receives and processes tasks
- [ ] AI prompt includes task context
- [ ] Fred accurately reports his GitHub integration task
- [ ] Agents with no tasks say they have none
- [ ] Task updates reflect immediately in agent responses

## What NOT to Touch

These are already working perfectly:
- Task Board UI (drag-drop, create, persistence)
- Monaco Editor (always visible, syntax highlighting)
- Video portraits
- Stats panel
- Agent switching
- Conversation history
- Firestore task storage

## Context Files to Review

1. **This handoff doc:** `MILO_HANDOFF_INSTRUCTIONS.md`
2. **Sprint 2 status:** `PHASE2_SPRINT2_COMPLETE.md` (note: says complete but task context isn't)
3. **Firebase config:** `src/config/firebase.ts`
4. **Task service:** `src/api/firestore.ts`

## Worker Information

The worker is deployed on Cloudflare and handles:
- Chat routing to Fireworks AI
- Conversation memory via Pinecone
- Cost tracking
- Currently missing: Task context injection

## The Bottom Line

**One function needs updating** (handleSendMessage) and **one worker endpoint** needs task context injection. Once connected, agents will finally see their real Action Items instead of making things up.

Without this fix, the entire Action Items system is just decoration - agents can't actually see what we assign them.

---

**Last Active:** August 21, 2025, 11:10 PM
**Developer:** Milo Hoffman
**Priority:** CRITICAL - Agents are completely blind to their work assignments
