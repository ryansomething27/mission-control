// TaskBoard.tsx - Project management kanban board for Mission Control
// Created by Milo Hoffman - August 21, 2025
// Updated by Bridget Thomas - August 24, 2025: Added task editing functionality

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import TaskCard from './TaskCard';
import CreateTaskModal from './CreateTaskModal';
import EditTaskModal from './EditTaskModal';
import { agents } from '../../api/agents';
import { TaskService } from '../../api/firestore';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: 'todo' | 'inprogress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  currentReviewer?: string;
  originalAssignee?: string;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

interface TaskBoardProps {
  includeReviewColumn?: boolean;
}

const TaskBoard: React.FC<TaskBoardProps> = ({ includeReviewColumn = false }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tasks, setTasks] = useState<{ [key: string]: Task }>({
    'task-1': {
      id: 'task-1',
      title: 'Set up GitHub integration',
      description: 'Connect Mission Control to GitHub API for code sync',
      assignee: 'fred',
      status: 'todo',
      priority: 'high',
      createdAt: new Date()
    }
  });

  const [columns, setColumns] = useState<{ [key: string]: Column }>({
    'todo': {
      id: 'todo',
      title: 'To Do',
      taskIds: ['task-1']
    },
    'inprogress': {
      id: 'inprogress',
      title: 'In Progress',
      taskIds: []
    },
    'review': {
      id: 'review', 
      title: 'Review',
      taskIds: []
    },
    'done': {
      id: 'done',
      title: 'Done',
      taskIds: []
    }
  });

  // Load tasks from Firestore on mount
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const allTasks = await TaskService.getAllTasks();
      
      if (allTasks.length > 0) {
        const tasksMap: { [key: string]: Task } = {};
        const newColumns = {
          'todo': { id: 'todo', title: 'To Do', taskIds: [] as string[] },
          'inprogress': { id: 'inprogress', title: 'In Progress', taskIds: [] as string[] },
          'review': { id: 'review', title: 'Review', taskIds: [] as string[] },
          'done': { id: 'done', title: 'Done', taskIds: [] as string[] }
        };
        
        allTasks.forEach(task => {
          tasksMap[task.id] = task;
          newColumns[task.status].taskIds.push(task.id);
        });
        
        setTasks(tasksMap);
        setColumns(newColumns);
      }
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const start = columns[source.droppableId];
    const finish = columns[destination.droppableId];

    if (start === finish) {
      // Reordering within same column
      const newTaskIds = Array.from(start.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = {
        ...start,
        taskIds: newTaskIds
      };

      setColumns({
        ...columns,
        [newColumn.id]: newColumn
      });
    } else {
      // Moving between columns
      const startTaskIds = Array.from(start.taskIds);
      startTaskIds.splice(source.index, 1);
      const newStart = {
        ...start,
        taskIds: startTaskIds
      };

      const finishTaskIds = Array.from(finish.taskIds);
      finishTaskIds.splice(destination.index, 0, draggableId);
      const newFinish = {
        ...finish,
        taskIds: finishTaskIds
      };

      setColumns({
        ...columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish
      });

      // Update task status locally
      const newStatus = destination.droppableId as 'todo' | 'inprogress' | 'review' | 'done';
      setTasks({
        ...tasks,
        [draggableId]: {
          ...tasks[draggableId],
          status: newStatus
        }
      });

      // Update in Firestore
      await TaskService.updateTaskStatus(draggableId, newStatus);
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      // Update in Firestore
      const updatedTask = await TaskService.updateTask(taskId, updates);
      
      // Update local state
      setTasks(prevTasks => ({
        ...prevTasks,
        [taskId]: {
          ...prevTasks[taskId],
          ...updates
        }
      }));

      setEditingTask(null);
    } catch (error) {
      console.error('Failed to update task:', error);
      // Fallback to local-only update
      setTasks(prevTasks => ({
        ...prevTasks,
        [taskId]: {
          ...prevTasks[taskId],
          ...updates
        }
      }));
      setEditingTask(null);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      // Delete from Firestore
      await TaskService.deleteTask(taskId);
      
      // Update local state
      const task = tasks[taskId];
      if (task) {
        const newTasks = { ...tasks };
        delete newTasks[taskId];
        setTasks(newTasks);

        // Remove from column
        const column = columns[task.status];
        setColumns({
          ...columns,
          [task.status]: {
            ...column,
            taskIds: column.taskIds.filter(id => id !== taskId)
          }
        });
      }

      setEditingTask(null);
    } catch (error) {
      console.error('Failed to delete task:', error);
      // Still remove locally on error
      const task = tasks[taskId];
      if (task) {
        const newTasks = { ...tasks };
        delete newTasks[taskId];
        setTasks(newTasks);

        const column = columns[task.status];
        setColumns({
          ...columns,
          [task.status]: {
            ...column,
            taskIds: column.taskIds.filter(id => id !== taskId)
          }
        });
      }
      setEditingTask(null);
    }
  };

  const handleCreateTask = async (newTask: Omit<Task, 'id' | 'createdAt'>) => {
    try {
      // Create task in Firestore
      const createdTask = await TaskService.createTask(newTask);
      
      // Update local state
      setTasks({
        ...tasks,
        [createdTask.id]: createdTask
      });

      setColumns({
        ...columns,
        [createdTask.status]: {
          ...columns[createdTask.status],
          taskIds: [...columns[createdTask.status].taskIds, createdTask.id]
        }
      });

      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to create task:', error);
      // Fallback to local-only creation
      const taskId = `task-${Date.now()}`;
      const task: Task = {
        ...newTask,
        id: taskId,
        createdAt: new Date()
      };

      setTasks({
        ...tasks,
        [taskId]: task
      });

      setColumns({
        ...columns,
        [task.status]: {
          ...columns[task.status],
          taskIds: [...columns[task.status].taskIds, taskId]
        }
      });

      setIsModalOpen(false);
    }
  };

  const getAgentName = (agentId: string): string => {
    const allAgents = Object.values(agents).flat();
    const agent = allAgents.find(a => a.id === agentId);
    return agent?.name || 'Unassigned';
  };

  if (isLoading) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 h-full flex items-center justify-center">
        <div className="text-gray-500 text-sm">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-300">Action Items</h3>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors flex items-center gap-1"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Action Item
        </button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className={`grid ${includeReviewColumn ? 'grid-cols-4' : 'grid-cols-3'} gap-2 flex-1 min-h-0`}>
          {Object.values(columns).filter(col => includeReviewColumn || col.id !== 'review').map(column => (
            <div key={column.id} className="bg-gray-800 rounded-lg p-2 flex flex-col">
              <div className="mb-2 pb-2 border-b border-gray-700 flex-shrink-0">
                <h4 className="text-xs font-semibold text-gray-400 uppercase">{column.title}</h4>
                <span className="text-xs text-gray-500">({column.taskIds.length})</span>
              </div>
              
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`space-y-2 flex-1 overflow-y-auto ${
                      snapshot.isDraggingOver ? 'bg-gray-700/30 rounded' : ''
                    }`}
                    style={{ minHeight: '100px' }}
                  >
                    {column.taskIds.map((taskId, index) => {
                      const task = tasks[taskId];
                      if (!task) return null;
                      
                      return (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={provided.draggableProps.style}
                            >
                              <TaskCard
                                task={task}
                                agentName={getAgentName(task.assignee)}
                                isDragging={snapshot.isDragging}
                                onEdit={() => setEditingTask(task)}
                              />
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Create Task Modal */}
      {isModalOpen && (
        <CreateTaskModal
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreateTask}
        />
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
};

export default TaskBoard;
