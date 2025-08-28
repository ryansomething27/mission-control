/**
 * Mission Control Worker v9.0 - Approval Workflow System
 * Adds corporate governance with review chains and approval hierarchy
 * Updated by Kori Willis - August 27, 2025
 */

// Organizational Hierarchy (for approval routing)
const ORGANIZATION = {
  hierarchy: {
    'ryan-glomboske': { level: 'ceo', reports_to: null, department: 'executive' },
    
    // Board & Executives
    'william-parrish': { level: 'board', reports_to: null, department: 'board' },
    'marty-byrde': { level: 'c_suite', reports_to: 'ryan-glomboske', department: 'finance' },
    'eddie-horniman': { level: 'c_suite', reports_to: 'ryan-glomboske', department: 'operations' },
    'sergio-marquina': { level: 'c_suite', reports_to: 'ryan-glomboske', department: 'strategy' },
    
    // Technology Department
    'eli-thompson': { level: 'department_head', reports_to: 'eddie-horniman', department: 'technology' },
    'nora-harding': { level: 'manager', reports_to: 'eli-thompson', department: 'technology' },
    'fred-smart': { level: 'lead', reports_to: 'nora-harding', department: 'technology' },
    'kori-willis': { level: 'senior', reports_to: 'fred-smart', department: 'technology' },
    'bridget-thomas': { level: 'senior', reports_to: 'fred-smart', department: 'technology' },
    'maya-patel': { level: 'senior', reports_to: 'fred-smart', department: 'technology' },
    'harper-quinn': { level: 'senior', reports_to: 'nora-harding', department: 'technology' },
    'milo-hoffman': { level: 'manager', reports_to: 'eli-thompson', department: 'technology' },
    'michael-cole': { level: 'lead', reports_to: 'nora-harding', department: 'technology' },
    'avery-james': { level: 'senior', reports_to: 'nicole-preston', department: 'product' },
    
    // Product
    'nicole-preston': { level: 'manager', reports_to: 'eddie-horniman', department: 'product' },
    
    // Marketing
    'emma-rivers': { level: 'manager', reports_to: 'eddie-horniman', department: 'marketing' },
    
    // Add more agents as needed...
  },
  
  levels: {
    'ceo': 5,
    'c_suite': 4,
    'department_head': 3,
    'manager': 2,
    'lead': 1,
    'senior': 0,
    'junior': 0,
    'board': 6  // Board can approve anything
  }
};

// Helper functions for approval workflow
function getAgentHierarchy(agentId) {
  return ORGANIZATION.hierarchy[agentId] || { level: 'junior', reports_to: null, department: 'unknown' };
}

function canApprove(reviewerLevel, requiredLevel) {
  const levels = ORGANIZATION.levels;
  const reviewerValue = levels[reviewerLevel] || 0;
  
  // Map approval levels to minimum reviewer levels
  const approvalRequirements = {
    'peer': 0,          // Any same level
    'lead': 1,          // Lead or higher
    'manager': 2,       // Manager or higher
    'department_head': 3, // Department head or higher
    'ceo': 5            // CEO only
  };
  
  const requiredValue = approvalRequirements[requiredLevel] || 0;
  return reviewerValue >= requiredValue;
}

function findReviewer(agentId, approvalLevel) {
  const agent = getAgentHierarchy(agentId);
  
  // For peer review, find any peer in same department
  if (approvalLevel === 'peer') {
    // In real system, would query for peers
    // For now, return their manager
    return agent.reports_to;
  }
  
  // For hierarchical review, find appropriate level
  let currentAgent = agent;
  while (currentAgent.reports_to) {
    const reviewer = getAgentHierarchy(currentAgent.reports_to);
    if (canApprove(reviewer.level, approvalLevel)) {
      return currentAgent.reports_to;
    }
    currentAgent = reviewer;
  }
  
  // If no appropriate reviewer found, escalate to CEO
  return 'ryan-glomboske';
}

function findNextReviewer(currentReviewerId) {
  const reviewer = getAgentHierarchy(currentReviewerId);
  return reviewer.reports_to || 'ryan-glomboske';
}

// Enhanced Firestore REST API with approval support
class EnhancedFirestore {
  constructor(projectId) {
    this.projectId = projectId;
    this.baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
  }

  // Existing methods remain the same...
  async getTasksByAgent(agentId) {
    try {
      const response = await fetch(`${this.baseUrl}/tasks`);
      
      if (!response.ok) {
        console.error('Firestore response:', response.status, await response.text());
        return [];
      }

      const data = await response.json();
      const tasks = [];
      
      if (data.documents) {
        for (const doc of data.documents) {
          if (doc.fields && doc.fields.assignee && doc.fields.assignee.stringValue === agentId) {
            tasks.push(this.documentToTask(doc));
          }
        }
      }
      
      return tasks;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return [];
    }
  }

  async getTasksForReview(reviewerId) {
    try {
      const response = await fetch(`${this.baseUrl}/tasks`);
      
      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      const tasks = [];
      
      if (data.documents) {
        for (const doc of data.documents) {
          if (doc.fields && 
              doc.fields.current_reviewer && 
              doc.fields.current_reviewer.stringValue === reviewerId &&
              doc.fields.status && 
              doc.fields.status.stringValue === 'review') {
            tasks.push(this.documentToTask(doc));
          }
        }
      }
      
      return tasks;
    } catch (error) {
      console.error('Error fetching review tasks:', error);
      return [];
    }
  }

  async getAllTasks() {
    try {
      const response = await fetch(`${this.baseUrl}/tasks`);
      
      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      const tasks = [];
      
      if (data.documents) {
        for (const doc of data.documents) {
          if (doc.fields) {
            tasks.push(this.documentToTask(doc));
          }
        }
      }
      
      return tasks;
    } catch (error) {
      console.error('Error fetching all tasks:', error);
      return [];
    }
  }

  async getTask(taskId) {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}`);
      
      if (!response.ok) {
        throw new Error('Task not found');
      }

      const doc = await response.json();
      return this.documentToTask(doc);
    } catch (error) {
      console.error('Error fetching task:', error);
      throw error;
    }
  }

  documentToTask(doc) {
    const fields = doc.fields;
    const taskId = doc.name.split('/').pop();
    
    return {
      id: taskId,
      title: fields.title?.stringValue || '',
      description: fields.description?.stringValue || '',
      status: fields.status?.stringValue || 'todo',
      priority: fields.priority?.stringValue || 'medium',
      assignee: fields.assignee?.stringValue || '',
      original_assignee: fields.original_assignee?.stringValue || fields.assignee?.stringValue || '',
      current_reviewer: fields.current_reviewer?.stringValue || null,
      approval_level: fields.approval_level?.stringValue || 'peer',
      review_chain: this.parseReviewChain(fields.review_chain),
      createdAt: fields.createdAt?.timestampValue || new Date().toISOString()
    };
  }

  parseReviewChain(reviewChainField) {
    if (!reviewChainField || !reviewChainField.arrayValue || !reviewChainField.arrayValue.values) {
      return [];
    }
    
    return reviewChainField.arrayValue.values.map(value => {
      if (value.mapValue && value.mapValue.fields) {
        const fields = value.mapValue.fields;
        return {
          reviewer_id: fields.reviewer_id?.stringValue || '',
          reviewer_name: fields.reviewer_name?.stringValue || '',
          action: fields.action?.stringValue || '',
          comments: fields.comments?.stringValue || '',
          timestamp: fields.timestamp?.timestampValue || ''
        };
      }
      return null;
    }).filter(item => item !== null);
  }

  async createTask(task) {
    try {
      const taskDoc = {
        fields: {
          title: { stringValue: task.title },
          description: { stringValue: task.description || '' },
          assignee: { stringValue: task.assignee },
          original_assignee: { stringValue: task.assignee },  // Set initially to assignee
          status: { stringValue: task.status || 'todo' },
          priority: { stringValue: task.priority || 'medium' },
          approval_level: { stringValue: task.approval_level || 'peer' },
          current_reviewer: task.current_reviewer ? { stringValue: task.current_reviewer } : { nullValue: null },
          review_chain: { arrayValue: { values: [] } },
          createdAt: { timestampValue: new Date().toISOString() }
        }
      };

      const response = await fetch(`${this.baseUrl}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskDoc)
      });

      if (!response.ok) {
        throw new Error('Failed to create task');
      }

      const data = await response.json();
      return {
        ...task,
        id: data.name.split('/').pop(),
        original_assignee: task.assignee,
        review_chain: [],
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async updateTask(taskId, updates) {
    try {
      const updateFields = {};
      
      if (updates.title !== undefined) {
        updateFields.title = { stringValue: updates.title };
      }
      if (updates.description !== undefined) {
        updateFields.description = { stringValue: updates.description };
      }
      if (updates.status !== undefined) {
        updateFields.status = { stringValue: updates.status };
      }
      if (updates.priority !== undefined) {
        updateFields.priority = { stringValue: updates.priority };
      }
      if (updates.assignee !== undefined) {
        updateFields.assignee = { stringValue: updates.assignee };
      }
      if (updates.current_reviewer !== undefined) {
        updateFields.current_reviewer = updates.current_reviewer ? 
          { stringValue: updates.current_reviewer } : 
          { nullValue: null };
      }
      if (updates.approval_level !== undefined) {
        updateFields.approval_level = { stringValue: updates.approval_level };
      }
      if (updates.review_chain !== undefined) {
        updateFields.review_chain = {
          arrayValue: {
            values: updates.review_chain.map(item => ({
              mapValue: {
                fields: {
                  reviewer_id: { stringValue: item.reviewer_id },
                  reviewer_name: { stringValue: item.reviewer_name },
                  action: { stringValue: item.action },
                  comments: { stringValue: item.comments },
                  timestamp: { timestampValue: item.timestamp }
                }
              }
            }))
          }
        };
      }
      
      updateFields.updatedAt = { timestampValue: new Date().toISOString() };

      const updateMask = Object.keys(updateFields).join(',');

      const response = await fetch(`${this.baseUrl}/tasks/${taskId}?updateMask.fieldPaths=${updateMask}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: updateFields })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to update task: ${error}`);
      }

      const data = await response.json();
      
      return {
        id: taskId,
        ...updates,
        updatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  async deleteTask(taskId) {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }

      return { success: true };
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Content-Type': 'application/json'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    
    // Use hardcoded project ID
    const firestore = new EnhancedFirestore('mission-control-blacksite');

    // Health check
    if (path === '/health') {
      return new Response(JSON.stringify({ 
        status: 'healthy',
        firebase: 'configured',
        version: '9.0',
        mode: 'approval-workflow'
      }), { headers: corsHeaders });
    }

    // Submit task for review
    if (path.match(/^\/tasks\/([^\/]+)\/submit$/) && request.method === 'POST') {
      const taskId = path.split('/')[2];
      
      try {
        const task = await firestore.getTask(taskId);
        const reviewer = findReviewer(task.assignee, task.approval_level);
        
        // Add submission to review chain
        const reviewChain = task.review_chain || [];
        reviewChain.push({
          reviewer_id: task.assignee,
          reviewer_name: task.assignee,
          action: 'submitted',
          comments: 'Task completed and submitted for review',
          timestamp: new Date().toISOString()
        });
        
        const updates = {
          status: 'review',
          current_reviewer: reviewer,
          review_chain: reviewChain
        };
        
        const updated = await firestore.updateTask(taskId, updates);
        
        return new Response(JSON.stringify({ 
          success: true,
          task: updated,
          reviewer: reviewer
        }), { headers: corsHeaders });
        
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to submit task',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // Approve task
    if (path.match(/^\/tasks\/([^\/]+)\/approve$/) && request.method === 'POST') {
      const taskId = path.split('/')[2];
      
      try {
        const { reviewerId, comments } = await request.json();
        
        if (!comments) {
          return new Response(JSON.stringify({ 
            error: 'Comments are required for approval'
          }), { 
            status: 400,
            headers: corsHeaders 
          });
        }
        
        const task = await firestore.getTask(taskId);
        const reviewer = getAgentHierarchy(reviewerId);
        
        // Add approval to review chain
        const reviewChain = task.review_chain || [];
        reviewChain.push({
          reviewer_id: reviewerId,
          reviewer_name: reviewerId,
          action: 'approved',
          comments: comments,
          timestamp: new Date().toISOString()
        });
        
        let updates;
        
        // Check if reviewer can fully approve
        if (canApprove(reviewer.level, task.approval_level)) {
          // Task is fully approved
          updates = {
            status: 'done',
            current_reviewer: null,
            review_chain: reviewChain
          };
        } else {
          // Need to escalate
          const nextReviewer = findNextReviewer(reviewerId);
          reviewChain.push({
            reviewer_id: 'system',
            reviewer_name: 'System',
            action: 'escalated',
            comments: `Escalated to ${nextReviewer} for higher-level approval`,
            timestamp: new Date().toISOString()
          });
          
          updates = {
            current_reviewer: nextReviewer,
            review_chain: reviewChain
          };
        }
        
        const updated = await firestore.updateTask(taskId, updates);
        
        return new Response(JSON.stringify({ 
          success: true,
          task: updated,
          fully_approved: updates.status === 'done'
        }), { headers: corsHeaders });
        
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to approve task',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // Reject task (request changes)
    if (path.match(/^\/tasks\/([^\/]+)\/reject$/) && request.method === 'POST') {
      const taskId = path.split('/')[2];
      
      try {
        const { reviewerId, comments } = await request.json();
        
        if (!comments) {
          return new Response(JSON.stringify({ 
            error: 'Comments are required when requesting changes'
          }), { 
            status: 400,
            headers: corsHeaders 
          });
        }
        
        const task = await firestore.getTask(taskId);
        
        // Add rejection to review chain
        const reviewChain = task.review_chain || [];
        reviewChain.push({
          reviewer_id: reviewerId,
          reviewer_name: reviewerId,
          action: 'rejected',
          comments: comments,
          timestamp: new Date().toISOString()
        });
        
        // Return task to original assignee
        const updates = {
          status: 'inprogress',
          current_reviewer: null,
          assignee: task.original_assignee,
          review_chain: reviewChain
        };
        
        const updated = await firestore.updateTask(taskId, updates);
        
        return new Response(JSON.stringify({ 
          success: true,
          task: updated,
          returned_to: task.original_assignee
        }), { headers: corsHeaders });
        
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to reject task',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // Get tasks for review
    if (path === '/tasks/my-reviews' && request.method === 'GET') {
      const reviewerId = url.searchParams.get('reviewer');
      
      if (!reviewerId) {
        return new Response(JSON.stringify({ 
          error: 'reviewer parameter required'
        }), { 
          status: 400,
          headers: corsHeaders 
        });
      }
      
      try {
        const tasks = await firestore.getTasksForReview(reviewerId);
        return new Response(JSON.stringify({ tasks }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to fetch review tasks',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // Chat endpoint remains the same
    if (path.startsWith('/chat/') && request.method === 'POST') {
      const agentId = path.split('/')[2];
      
      try {
        const { message, history = [], agentName, agentRole, modelId } = await request.json();
        
        if (!modelId) {
          return new Response(JSON.stringify({ 
            error: 'modelId is required',
            details: 'Frontend must pass the OpenRouter model ID'
          }), { 
            status: 400,
            headers: corsHeaders 
          });
        }

        // Get tasks for context
        const tasks = await firestore.getTasksByAgent(agentId);
        const reviewTasks = await firestore.getTasksForReview(agentId);
        
        let taskContext = '';
        if (tasks && tasks.length > 0) {
          taskContext = '\n\nYour Action Items:\n' + 
            tasks.map(t => `- [${t.priority.toUpperCase()}] ${t.title}: ${t.description} (Status: ${t.status})`).join('\n');
        }
        
        if (reviewTasks && reviewTasks.length > 0) {
          taskContext += '\n\nTasks Awaiting Your Review:\n' +
            reviewTasks.map(t => `- ${t.title} from ${t.original_assignee} (Priority: ${t.priority})`).join('\n');
        }

        console.log(`Agent ${agentId} using model: ${modelId}`);

        // Call OpenRouter
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'https://mission-control.blacksite.dev',
            'X-Title': 'Mission Control',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: modelId,
            messages: [
              {
                role: 'system',
                content: `You are ${agentName || agentId}, ${agentRole || 'team member'} at Blacksite Labs.${taskContext}`
              },
              ...history.slice(-10),
              { role: 'user', content: message }
            ],
            temperature: 0.7,
            max_tokens: 2000
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`OpenRouter error for ${agentId}:`, errorText);
          throw new Error(`OpenRouter error: ${errorText}`);
        }

        const data = await response.json();
        
        return new Response(JSON.stringify({
          success: true,
          response: data.choices[0].message.content,
          usage: data.usage,
          agent: agentName || agentId,
          modelId: modelId
        }), { headers: corsHeaders });

      } catch (error) {
        console.error('Chat error:', error);
        return new Response(JSON.stringify({ 
          error: 'Failed to process chat',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // GET all tasks
    if (path === '/tasks' && request.method === 'GET') {
      try {
        const tasks = await firestore.getAllTasks();
        return new Response(JSON.stringify({ tasks }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to fetch tasks',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // GET tasks by agent
    if (path.startsWith('/tasks/agent/') && request.method === 'GET') {
      const agentId = path.split('/')[3];
      try {
        const tasks = await firestore.getTasksByAgent(agentId);
        return new Response(JSON.stringify({ tasks }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to fetch agent tasks',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // CREATE new task
    if (path === '/tasks' && request.method === 'POST') {
      try {
        const task = await request.json();
        const created = await firestore.createTask(task);
        return new Response(JSON.stringify({ task: created }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to create task',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // UPDATE task (PATCH)
    if (path.startsWith('/tasks/') && request.method === 'PATCH') {
      const taskId = path.split('/')[2];
      
      // Don't process approval endpoints as regular updates
      if (path.includes('/submit') || path.includes('/approve') || path.includes('/reject')) {
        return new Response(JSON.stringify({ 
          error: 'Use specific approval endpoints'
        }), { 
          status: 400,
          headers: corsHeaders 
        });
      }
      
      try {
        const updates = await request.json();
        const updated = await firestore.updateTask(taskId, updates);
        return new Response(JSON.stringify({ task: updated }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to update task',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // DELETE task
    if (path.startsWith('/tasks/') && request.method === 'DELETE') {
      const taskId = path.split('/')[2];
      try {
        await firestore.deleteTask(taskId);
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to delete task',
          details: error.message
        }), { 
          status: 500,
          headers: corsHeaders 
        });
      }
    }

    // 404 for unknown routes
    return new Response(JSON.stringify({ 
      error: 'Not found',
      availableEndpoints: [
        'GET /health',
        'POST /chat/{agentId} - requires modelId in body',
        'GET /tasks',
        'GET /tasks/agent/{agentId}',
        'POST /tasks',
        'PATCH /tasks/{taskId}',
        'DELETE /tasks/{taskId}',
        // New approval endpoints
        'POST /tasks/{taskId}/submit - Submit for review',
        'POST /tasks/{taskId}/approve - Approve task',
        'POST /tasks/{taskId}/reject - Request changes',
        'GET /tasks/my-reviews?reviewer={agentId} - Get review queue'
      ]
    }), { 
      status: 404,
      headers: corsHeaders 
    });
  }
};