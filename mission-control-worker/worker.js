/**
 * Mission Control Worker v8.0 - Dynamic Model Support
 * Accepts modelId from frontend - no hardcoded agents
 * Updated by Kori Willis - August 25, 2025
 */

// Simplified Firestore REST API
class SimpleFirestore {
  constructor(projectId) {
    this.projectId = projectId;
    this.baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
  }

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
            tasks.push({
              id: doc.name.split('/').pop(),
              title: doc.fields.title?.stringValue || '',
              description: doc.fields.description?.stringValue || '',
              status: doc.fields.status?.stringValue || 'todo',
              priority: doc.fields.priority?.stringValue || 'medium',
              assignee: agentId,
              createdAt: doc.fields.createdAt?.timestampValue || new Date().toISOString()
            });
          }
        }
      }
      
      return tasks;
    } catch (error) {
      console.error('Error fetching tasks:', error);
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
            tasks.push({
              id: doc.name.split('/').pop(),
              title: doc.fields.title?.stringValue || '',
              description: doc.fields.description?.stringValue || '',
              status: doc.fields.status?.stringValue || 'todo',
              priority: doc.fields.priority?.stringValue || 'medium',
              assignee: doc.fields.assignee?.stringValue || '',
              createdAt: doc.fields.createdAt?.timestampValue || new Date().toISOString()
            });
          }
        }
      }
      
      return tasks;
    } catch (error) {
      console.error('Error fetching all tasks:', error);
      return [];
    }
  }

  async createTask(task) {
    try {
      const taskDoc = {
        fields: {
          title: { stringValue: task.title },
          description: { stringValue: task.description || '' },
          assignee: { stringValue: task.assignee },
          status: { stringValue: task.status || 'todo' },
          priority: { stringValue: task.priority || 'medium' },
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
    const firestore = new SimpleFirestore('mission-control-blacksite');

    // Health check
    if (path === '/health') {
      return new Response(JSON.stringify({ 
        status: 'healthy',
        firebase: 'configured',
        version: '8.0',
        mode: 'dynamic-models'
      }), { headers: corsHeaders });
    }

    // Chat endpoint - NOW ACCEPTS modelId FROM FRONTEND
    if (path.startsWith('/chat/') && request.method === 'POST') {
      const agentId = path.split('/')[2];
      
      try {
        const { message, history = [], agentName, agentRole, modelId } = await request.json();
        
        // Validate required fields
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
        
        let taskContext = '';
        if (tasks && tasks.length > 0) {
          taskContext = '\n\nYour current Action Items:\n' + 
            tasks.map(t => `- [${t.priority.toUpperCase()}] ${t.title}: ${t.description}`).join('\n');
        } else {
          taskContext = '\n\nYou have no Action Items assigned.';
        }

        console.log(`Agent ${agentId} using model: ${modelId}`);

        // Call OpenRouter with the provided modelId
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'https://mission-control.blacksite.dev',
            'X-Title': 'Mission Control',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: modelId,  // Use the modelId directly from frontend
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
        'DELETE /tasks/{taskId}'
      ]
    }), { 
      status: 404,
      headers: corsHeaders 
    });
  }
};