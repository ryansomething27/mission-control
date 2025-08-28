// Firestore integration for Mission Control
// Updated by Kori Willis - August 23, 2025

import { Task } from '../components/Tasks/TaskBoard';

const FIRESTORE_API = 'https://mission-control-production.ryan-glomboske.workers.dev';

export interface FirestoreTask extends Task {
  projectId?: string;
  updatedAt?: Date;
}

export class TaskService {
  // Create a new task in Firestore
  static async createTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    try {
      const response = await fetch(`${FIRESTORE_API}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task)
      });
      
      if (!response.ok) throw new Error('Failed to create task');
      const data = await response.json();
      return data.task;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  // Get all tasks for an agent
  static async getAgentTasks(agentId: string): Promise<Task[]> {
    try {
      const response = await fetch(`${FIRESTORE_API}/tasks/agent/${agentId}`);
      
      if (!response.ok) return [];
      const data = await response.json();
      return data.tasks || [];
    } catch (error) {
      console.error('Error fetching agent tasks:', error);
      return [];
    }
  }

  // Get all tasks for the board
  static async getAllTasks(): Promise<Task[]> {
    try {
      const response = await fetch(`${FIRESTORE_API}/tasks`);
      
      if (!response.ok) return [];
      const data = await response.json();
      return data.tasks || [];
    } catch (error) {
      console.error('Error fetching all tasks:', error);
      return [];
    }
  }

  // Update task (any field)
  static async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
    try {
      const response = await fetch(`${FIRESTORE_API}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      
      if (!response.ok) throw new Error('Failed to update task');
      const data = await response.json();
      return data.task;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  // Update task status (for drag and drop)
  static async updateTaskStatus(taskId: string, status: 'todo' | 'inprogress' | 'done'): Promise<void> {
    try {
      await fetch(`${FIRESTORE_API}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  }

  // Update task assignment
  static async updateTaskAssignee(taskId: string, assignee: string): Promise<void> {
    try {
      await fetch(`${FIRESTORE_API}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignee })
      });
    } catch (error) {
      console.error('Error updating task assignee:', error);
    }
  }

  // Delete task
  static async deleteTask(taskId: string): Promise<void> {
    try {
      const response = await fetch(`${FIRESTORE_API}/tasks/${taskId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete task');
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }
}