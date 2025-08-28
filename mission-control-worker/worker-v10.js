/**
 * Mission Control Worker v10.0 - Role-Based Governance with Testing
 * Dynamic role assignment, testing phase, and loop prevention
 * Updated by Kori Willis - August 27, 2025
 */

// Role-based system (not person-specific)
const ROLES = {
  'ceo': { level: 6, can_approve: ['ceo'] },
  'board': { level: 7, can_approve: ['ceo', 'board'] },
  'c_suite': { level: 5, can_approve: ['department_head', 'manager', 'lead', 'peer'] },
  'department_head': { level: 4, can_approve: ['manager', 'lead', 'peer'] },
  'manager': { level: 3, can_approve: ['lead', 'peer'] },
  'lead': { level: 2, can_approve: ['peer'] },
  'qa_lead': { level: 2, can_approve: ['qa_review'] },
  'senior': { level: 1, can_approve: [] },
  'qa_technician': { level: 1, can_approve: [] },
  'junior': { level: 0, can_approve: [] }
};

// Dynamic agent-to-role mapping (easily updateable)
const AGENT_ROLES = {
  'ryan-glomboske': { role: 'ceo', department: 'executive', reports_to: null },
  'william-parrish': { role: 'board', department: 'board', reports_to: null },
  'marty-byrde': { role: 'c_suite', department: 'finance', reports_to: 'ryan-glomboske' },
  'eddie-horniman': { role: 'c_suite', department: 'operations', reports_to: 'ryan-glomboske' },
  'sergio-marquina': { role: 'c_suite', department: 'strategy', reports_to: 'ryan-glomboske' },
  
  'eli-thompson': { role: 'department_head', department: 'technology', reports_to: 'eddie-horniman' },
  'nora-harding': { role: 'manager', department: 'technology', reports_to: 'eli-thompson' },
  'fred-smart': { role: 'lead', department: 'development', reports_to: 'nora-harding' },
  'leo-martinez': { role: 'qa_lead', department: 'quality', reports_to: 'nora-harding' },
  
  'kori-willis': { role: 'senior', department: 'development', reports_to: 'fred-smart' },
  'bridget-thomas': { role: 'senior', department: 'development', reports_to: 'fred-smart' },
  'maya-patel': { role: 'senior', department: 'development', reports_to: 'fred-smart' },
  'harper-quinn': { role: 'senior', department: 'architecture', reports_to: 'nora-harding' },
  'zane-foster': { role: 'qa_technician', department: 'quality', reports_to: 'leo-martinez' },
  'milo-hoffman': { role: 'manager', department: 'infrastructure', reports_to: 'eli-thompson' },
  'avery-james': { role: 'senior', department: 'design', reports_to: 'nicole-preston' },
  'nicole-preston': { role: 'manager', department: 'product', reports_to: 'eddie-horniman' },
  'emma-rivers': { role: 'manager', department: 'marketing', reports_to: 'eddie-horniman' }
};

// Helper functions
function getAgentInfo(agentId) {
  return AGENT_ROLES[agentId] || { role: 'junior', department: 'unknown', reports_to: null };
}

function getRoleLevel(role) {
  return ROLES[role]?.level || 0;
}

function canApprove(reviewerRole, requiredApproval) {
  const roleConfig = ROLES[reviewerRole];
  if (!roleConfig) return false;
  
  // Map approval requirements to minimum levels
  const approvalLevels = {
    'peer': 0,
    'lead': 2,
    'manager': 3,
    'department_head': 4,
    'c_suite': 5,
    'ceo': 6
  };
  
  const requiredLevel = approvalLevels[requiredApproval] || 0;
  return roleConfig.level >= requiredLevel;
}

function findReviewer(agentId, approvalLevel, rejectCount = 0) {
  const agent = getAgentInfo(agentId);
  
  // After 3 rejections, skip to next level
  if (rejectCount >= 3 && agent.reports_to) {
    const manager = getAgentInfo(agent.reports_to);
    if (manager.reports_to) {
      return manager.reports_to; // Skip one level up
    }
  }
  
  // For peer review, find lead in department
  if (approvalLevel === 'peer') {
    // Find someone with lead role in same department
    for (const [id, info] of Object.entries(AGENT_ROLES)) {
      if (info.role === 'lead' && info.department === agent.department) {
        return id;
      }
    }
  }
  
  // Walk up the chain to find appropriate reviewer
  let currentAgent = agent;
  while (currentAgent.reports_to) {
    const reviewer = getAgentInfo(currentAgent.reports_to);
    if (canApprove(reviewer.role, approvalLevel)) {
      return currentAgent.reports_to;
    }
    currentAgent = reviewer;
  }
  
  return 'ryan-glomboske'; // Ultimate fallback
}

function findQALead() {
  // Find the QA lead dynamically
  for (const [id, info] of Object.entries(AGENT_ROLES)) {
    if (info.role === 'qa_lead') {
      return id;
    }
  }
  return null;
}

// Enhanced Firestore with testing support
class GovernanceFirestore {
  constructor(projectId) {
    this.projectId = projectId;
    this.baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
  }

  async getTasksByAgent(agentId) {
    try {
      const response = await fetch(`${this.baseUrl}/tasks`);
      if (!response.ok) return [];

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
      if (!response.ok) return [];

      const data = await response.json();
      const tasks = [];
      
      if (data.documents) {
        for (const doc of data.documents) {
          if (doc.fields && 
              doc.fields.current_reviewer && 
              doc.fields.current_reviewer.stringValue === reviewerId &&
              (doc.fields.status.stringValue === 'review' || 
               doc.fields.status.stringValue === 'testing')) {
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

  async getTask(taskId) {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}`);
      if (!response.ok) throw new Error('Task not found');

      const doc = await response.json();
      return this.documentToTask(doc);
    } catch (error) {
      console.error('Error fetching task:', error);
      throw error;
    }
  }

  async getAllTasks() {
    try {
      const response = await fetch(`${this.baseUrl}/tasks`);
      if (!response.ok) return [];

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
      rejection_count: fields.rejection_count?.integerValue || 0,
      test_failure_count: fields.test_failure_count?.integerValue || 0,
      review_chain: this.parseReviewChain(fields.review_chain),
      test_results: this.parseTestResults(fields.test_results),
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
          reviewer_role: fields.reviewer_role?.stringValue || '',
          action: fields.action?.stringValue || '',
          comments: fields.comments?.stringValue || '',
          timestamp: fields.timestamp?.timestampValue || '',
          auto_fixed: fields.auto_fixed?.booleanValue || false
        };
      }
      return null;
    }).filter(item => item !== null);
  }

  parseTestResults(testResultsField) {
    if (!testResultsField || !testResultsField.arrayValue || !testResultsField.arrayValue.values) {
      return [];
    }
    
    return testResultsField.arrayValue.values.map(value => {
      if (value.mapValue && value.mapValue.fields) {
        const fields = value.mapValue.fields;
        return {
          test_id: fields.test_id?.stringValue || '',
          test_type: fields.test_type?.stringValue || '',
          status: fields.status?.stringValue || '',
          errors: fields.errors?.stringValue || '',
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
          original_assignee: { stringValue: task.assignee },
          status: { stringValue: task.status || 'todo' },
          priority: { stringValue: task.priority || 'medium' },
          approval_level: { stringValue: task.approval_level || 'peer' },
          current_reviewer: task.current_reviewer ? { stringValue: task.current_reviewer } : { nullValue: null },
          rejection_count: { integerValue: 0 },
          test_failure_count: { integerValue: 0 },
          review_chain: { arrayValue: { values: [] } },
          test_results: { arrayValue: { values: [] } },
          createdAt: { timestampValue: new Date().toISOString() }
        }
      };

      const response = await fetch(`${this.baseUrl}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskDoc)
      });

      if (!response.ok) throw new Error('Failed to create task');

      const data = await response.json();
      return {
        ...task,
        id: data.name.split('/').pop(),
        original_assignee: task.assignee,
        rejection_count: 0,
        test_failure_count: 0,
        review_chain: [],
        test_results: [],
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
      
      // Map all possible update fields
      const fieldMappings = {
        title: 'stringValue',
        description: 'stringValue',
        status: 'stringValue',
        priority: 'stringValue',
        assignee: 'stringValue',
        approval_level: 'stringValue'
      };

      for (const [field, valueType] of Object.entries(fieldMappings)) {
        if (updates[field] !== undefined) {
          updateFields[field] = { [valueType]: updates[field] };
        }
      }

      // Handle nullable fields
      if (updates.current_reviewer !== undefined) {
        updateFields.current_reviewer = updates.current_reviewer ? 
          { stringValue: updates.current_reviewer } : 
          { nullValue: null };
      }

      // Handle integer fields
      if (updates.rejection_count !== undefined) {
        updateFields.rejection_count = { integerValue: updates.rejection_count };
      }
      if (updates.test_failure_count !== undefined) {
        updateFields.test_failure_count = { integerValue: updates.test_failure_count };
      }

      // Handle array fields
      if (updates.review_chain !== undefined) {
        updateFields.review_chain = {
          arrayValue: {
            values: updates.review_chain.map(item => ({
              mapValue: {
                fields: {
                  reviewer_id: { stringValue: item.reviewer_id },
                  reviewer_name: { stringValue: item.reviewer_name },
                  reviewer_role: { stringValue: item.reviewer_role || '' },
                  action: { stringValue: item.action },
                  comments: { stringValue: item.comments },
                  timestamp: { timestampValue: item.timestamp },
                  auto_fixed: { booleanValue: item.auto_fixed || false }
                }
              }
            }))
          }
        };
      }

      if (updates.test_results !== undefined) {
        updateFields.test_results = {
          arrayValue: {
            values: updates.test_results.map(item => ({
              mapValue: {
                fields: {
                  test_id: { stringValue: item.test_id },
                  test_type: { stringValue: item.test_type },
                  status: { stringValue: item.status },
                  errors: { stringValue: item.errors || '' },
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

      return { id: taskId, ...updates, updatedAt: new Date().toISOString() };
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

      if (!response.ok) throw new Error('Failed to delete task');
      return { success: true };
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }
}

export default {
  async fetch(request, env, ctx) {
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
    const firestore = new GovernanceFirestore('mission-control-blacksite');

    // Health check
    if (path === '/health') {
      return new Response(JSON.stringify({ 
        status: 'healthy',
        firebase: 'configured',
        version: '10.0',
        mode: 'role-based-governance',
        features: ['approval-workflow', 'testing-phase', 'loop-prevention', 'dynamic-roles']
      }), { headers: corsHeaders });
    }

    // Submit task for review
    if (path.match(/^\/tasks\/([^\/]+)\/submit$/) && request.method === 'POST') {
      const taskId = path.split('/')[2];
      
      try {
        const task = await firestore.getTask(taskId);
        const agent = getAgentInfo(task.assignee);
        const reviewer = findReviewer(task.assignee, task.approval_level);
        
        const reviewChain = task.review_chain || [];
        reviewChain.push({
          reviewer_id: task.assignee,
          reviewer_name: task.assignee,
          reviewer_role: agent.role,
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
        }), { status: 500, headers: corsHeaders });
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
          }), { status: 400, headers: corsHeaders });
        }
        
        const task = await firestore.getTask(taskId);
        const reviewer = getAgentInfo(reviewerId);
        
        const reviewChain = task.review_chain || [];
        reviewChain.push({
          reviewer_id: reviewerId,
          reviewer_name: reviewerId,
          reviewer_role: reviewer.role,
          action: 'approved',
          comments: comments,
          timestamp: new Date().toISOString()
        });
        
        let updates;
        
        // Check if we need to go to testing (after manager approval)
        if (reviewer.role === 'manager' && task.status === 'review') {
          // Send to QA testing
          const qaLead = findQALead();
          updates = {
            status: 'testing',
            current_reviewer: qaLead,
            review_chain: reviewChain
          };
        }
        // Check if reviewer can fully approve
        else if (canApprove(reviewer.role, task.approval_level)) {
          updates = {
            status: 'done',
            current_reviewer: null,
            review_chain: reviewChain
          };
        } else {
          // Escalate to next level
          const nextReviewer = findReviewer(reviewerId, task.approval_level);
          reviewChain.push({
            reviewer_id: 'system',
            reviewer_name: 'System',
            reviewer_role: 'system',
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
          fully_approved: updates.status === 'done',
          sent_to_testing: updates.status === 'testing'
        }), { headers: corsHeaders });
        
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to approve task',
          details: error.message
        }), { status: 500, headers: corsHeaders });
      }
    }

    // Reject task (request changes)
    if (path.match(/^\/tasks\/([^\/]+)\/reject$/) && request.method === 'POST') {
      const taskId = path.split('/')[2];
      
      try {
        const { reviewerId, comments, autoFix } = await request.json();
        
        if (!comments) {
          return new Response(JSON.stringify({ 
            error: 'Comments are required when requesting changes'
          }), { status: 400, headers: corsHeaders });
        }
        
        const task = await firestore.getTask(taskId);
        const reviewer = getAgentInfo(reviewerId);
        const rejectionCount = (task.rejection_count || 0) + 1;
        
        const reviewChain = task.review_chain || [];
        
        // After 3 rejections, reviewer must fix
        if (rejectionCount >= 3) {
          reviewChain.push({
            reviewer_id: reviewerId,
            reviewer_name: reviewerId,
            reviewer_role: reviewer.role,
            action: 'reviewer_corrected',
            comments: `Fixed after ${rejectionCount} rejections: ${comments}`,
            timestamp: new Date().toISOString(),
            auto_fixed: true
          });
          
          // Escalate with fix flag
          const nextReviewer = reviewer.reports_to;
          const updates = {
            status: 'review',
            current_reviewer: nextReviewer,
            review_chain: reviewChain,
            rejection_count: 0  // Reset count after fix
          };
          
          const updated = await firestore.updateTask(taskId, updates);
          
          return new Response(JSON.stringify({ 
            success: true,
            task: updated,
            action: 'reviewer_corrected_and_escalated',
            message: 'Reviewer fixed issues after 3 rejections and escalated'
          }), { headers: corsHeaders });
          
        } else {
          // Normal rejection flow
          reviewChain.push({
            reviewer_id: reviewerId,
            reviewer_name: reviewerId,
            reviewer_role: reviewer.role,
            action: 'rejected',
            comments: comments,
            timestamp: new Date().toISOString()
          });
          
          const updates = {
            status: 'inprogress',
            current_reviewer: null,
            assignee: task.original_assignee,
            rejection_count: rejectionCount,
            review_chain: reviewChain
          };
          
          const updated = await firestore.updateTask(taskId, updates);
          
          return new Response(JSON.stringify({ 
            success: true,
            task: updated,
            returned_to: task.original_assignee,
            rejection_count: rejectionCount
          }), { headers: corsHeaders });
        }
        
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to reject task',
          details: error.message
        }), { status: 500, headers: corsHeaders });
      }
    }

    // Test task
    if (path.match(/^\/tasks\/([^\/]+)\/test$/) && request.method === 'POST') {
      const taskId = path.split('/')[2];
      
      try {
        const { testerId, testType, results } = await request.json();
        
        const task = await firestore.getTask(taskId);
        const testResults = task.test_results || [];
        const reviewChain = task.review_chain || [];
        
        testResults.push({
          test_id: `test_${Date.now()}`,
          test_type: testType,
          status: results.success ? 'passed' : 'failed',
          errors: results.errors || '',
          timestamp: new Date().toISOString()
        });
        
        let updates;
        
        if (results.success) {
          // Test passed, continue to next review level
          const nextReviewer = findReviewer(task.current_reviewer, task.approval_level);
          
          reviewChain.push({
            reviewer_id: testerId,
            reviewer_name: testerId,
            reviewer_role: 'qa_technician',
            action: 'test_passed',
            comments: `All ${testType} tests passed`,
            timestamp: new Date().toISOString()
          });
          
          updates = {
            status: 'review',
            current_reviewer: nextReviewer,
            test_results: testResults,
            review_chain: reviewChain
          };
        } else {
          // Test failed
          const failureCount = (task.test_failure_count || 0) + 1;
          
          if (failureCount >= 3) {
            // After 3 failures, escalate to department head
            reviewChain.push({
              reviewer_id: testerId,
              reviewer_name: testerId,
              reviewer_role: 'qa_technician',
              action: 'test_critical_failure',
              comments: `Critical: ${failureCount} test failures. ${results.errors}`,
              timestamp: new Date().toISOString()
            });
            
            // Find department head
            const deptHead = Object.entries(AGENT_ROLES).find(
              ([id, info]) => info.role === 'department_head' && info.department === 'technology'
            )?.[0] || 'eli-thompson';
            
            updates = {
              status: 'review',
              current_reviewer: deptHead,
              test_failure_count: failureCount,
              test_results: testResults,
              review_chain: reviewChain
            };
          } else {
            // Return to developer
            reviewChain.push({
              reviewer_id: testerId,
              reviewer_name: testerId,
              reviewer_role: 'qa_technician',
              action: 'test_failed',
              comments: `Test failure ${failureCount}: ${results.errors}`,
              timestamp: new Date().toISOString()
            });
            
            updates = {
              status: 'inprogress',
              current_reviewer: null,
              assignee: task.original_assignee,
              test_failure_count: failureCount,
              test_results: testResults,
              review_chain: reviewChain
            };
          }
        }
        
        const updated = await firestore.updateTask(taskId, updates);
        
        return new Response(JSON.stringify({ 
          success: true,
          task: updated,
          test_status: results.success ? 'passed' : 'failed',
          failure_count: task.test_failure_count || 0
        }), { headers: corsHeaders });
        
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to test task',
          details: error.message
        }), { status: 500, headers: corsHeaders });
      }
    }

    // Get tasks for review
    if (path === '/tasks/my-reviews' && request.method === 'GET') {
      const reviewerId = url.searchParams.get('reviewer');
      
      if (!reviewerId) {
        return new Response(JSON.stringify({ 
          error: 'reviewer parameter required'
        }), { status: 400, headers: corsHeaders });
      }
      
      try {
        const tasks = await firestore.getTasksForReview(reviewerId);
        return new Response(JSON.stringify({ tasks }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to fetch review tasks',
          details: error.message
        }), { status: 500, headers: corsHeaders });
      }
    }

    // Chat endpoint
    if (path.startsWith('/chat/') && request.method === 'POST') {
      const agentId = path.split('/')[2];
      
      try {
        const { message, history = [], agentName, agentRole, modelId } = await request.json();
        
        if (!modelId) {
          return new Response(JSON.stringify({ 
            error: 'modelId is required'
          }), { status: 400, headers: corsHeaders });
        }

        // Get organizational context
        const agentInfo = getAgentInfo(agentId);
        let orgContext = '';
        
        // Determine who this agent reports to (by role)
        if (agentInfo.reports_to) {
          const supervisor = getAgentInfo(agentInfo.reports_to);
          orgContext = `\nYou are a ${agentInfo.role.replace('_', ' ')} in the ${agentInfo.department} department.`;
          orgContext += `\nYour work is reviewed by your ${supervisor.role.replace('_', ' ')} (currently ${agentInfo.reports_to}).`;
        } else if (agentInfo.role === 'ceo') {
          orgContext = '\nYou are the CEO and have final approval authority on all major decisions.';
        }
        
        // Find who reports to this agent (by role)
        const directReports = Object.entries(AGENT_ROLES)
          .filter(([id, info]) => info.reports_to === agentId)
          .map(([id, info]) => ({ id, role: info.role, department: info.department }));
        
        if (directReports.length > 0) {
          orgContext += `\nYou supervise ${directReports.length} team members:`;
          directReports.forEach(report => {
            orgContext += `\n  - ${report.id} (${report.role.replace('_', ' ')})`;
          });
        }
        
        // Add approval level context
        orgContext += '\n\nApproval levels in the organization:';
        orgContext += '\n- peer: Reviewed by team lead';
        orgContext += '\n- lead: Requires lead-level approval';
        orgContext += '\n- manager: Requires manager-level approval';
        orgContext += '\n- department_head: Requires department head approval';
        orgContext += '\n- ceo: Requires CEO approval';
        
        const tasks = await firestore.getTasksByAgent(agentId);
        const reviewTasks = await firestore.getTasksForReview(agentId);
        
        let taskContext = '';
        if (tasks && tasks.length > 0) {
          taskContext = '\n\nYour Action Items:\n' + 
            tasks.map(t => {
              let status = t.status;
              if (t.rejection_count > 0) status += ` (${t.rejection_count} rejections)`;
              if (t.test_failure_count > 0) status += ` (${t.test_failure_count} test failures)`;
              return `- [${t.priority.toUpperCase()}] ${t.title}: ${t.description} (Status: ${status})`;
            }).join('\n');
        }
        
        if (reviewTasks && reviewTasks.length > 0) {
          taskContext += '\n\nTasks Awaiting Your Review:\n' +
            reviewTasks.map(t => {
              const action = t.status === 'testing' ? 'Testing' : 'Review';
              return `- [${action}] ${t.title} from ${t.original_assignee} (Priority: ${t.priority})`;
            }).join('\n');
        }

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
                content: `You are ${agentName || agentId}, ${agentRole || 'team member'} at Blacksite Labs.${orgContext}${taskContext}`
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
        }), { status: 500, headers: corsHeaders });
      }
    }

    // Standard CRUD endpoints
    if (path === '/tasks' && request.method === 'GET') {
      try {
        const tasks = await firestore.getAllTasks();
        return new Response(JSON.stringify({ tasks }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to fetch tasks'
        }), { status: 500, headers: corsHeaders });
      }
    }

    if (path.startsWith('/tasks/agent/') && request.method === 'GET') {
      const agentId = path.split('/')[3];
      try {
        const tasks = await firestore.getTasksByAgent(agentId);
        return new Response(JSON.stringify({ tasks }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to fetch agent tasks'
        }), { status: 500, headers: corsHeaders });
      }
    }

    if (path === '/tasks' && request.method === 'POST') {
      try {
        const task = await request.json();
        const created = await firestore.createTask(task);
        return new Response(JSON.stringify({ task: created }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to create task'
        }), { status: 500, headers: corsHeaders });
      }
    }

    if (path.startsWith('/tasks/') && request.method === 'PATCH') {
      const taskId = path.split('/')[2];
      
      if (path.includes('/submit') || path.includes('/approve') || 
          path.includes('/reject') || path.includes('/test')) {
        return new Response(JSON.stringify({ 
          error: 'Use specific workflow endpoints'
        }), { status: 400, headers: corsHeaders });
      }
      
      try {
        const updates = await request.json();
        const updated = await firestore.updateTask(taskId, updates);
        return new Response(JSON.stringify({ task: updated }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to update task'
        }), { status: 500, headers: corsHeaders });
      }
    }

    if (path.startsWith('/tasks/') && request.method === 'DELETE') {
      const taskId = path.split('/')[2];
      try {
        await firestore.deleteTask(taskId);
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ 
          error: 'Failed to delete task'
        }), { status: 500, headers: corsHeaders });
      }
    }

    // 404
    return new Response(JSON.stringify({ 
      error: 'Not found',
      availableEndpoints: [
        'GET /health',
        'POST /chat/{agentId}',
        'GET /tasks',
        'GET /tasks/agent/{agentId}',
        'POST /tasks',
        'PATCH /tasks/{taskId}',
        'DELETE /tasks/{taskId}',
        'POST /tasks/{taskId}/submit',
        'POST /tasks/{taskId}/approve',
        'POST /tasks/{taskId}/reject',
        'POST /tasks/{taskId}/test',
        'GET /tasks/my-reviews?reviewer={agentId}'
      ]
    }), { status: 404, headers: corsHeaders });
  }
};