// TaskBoard.tsx - Project management kanban board for Mission Control
// Created by Milo Hoffman - August 21, 2025

import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import TaskCard from './TaskCard';
import CreateTaskModal from './CreateTaskModal';
import { agents } from '../../api/agents';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: 'todo' | 'inprogress' | 'done';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

const TaskBoard: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState<{ [key: string]: Task }>({
    'task-1': {
      id: 'task-1',
      title: 'Set up GitHub integration',
      description: 'Connect Mission Control to GitHub API for code sync',
      assignee: 'fred',
      status: 'todo',
      priority: 'high',
      createdAt: new Date()
    },
    'task-2': {
      id: 'task-2',
      title: 'Implement memory persistence',
      description: 'Add Firestore backend for conversation history',
      assignee: 'kori',
      status: 'inprogress',
      priority: 'medium',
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
      taskIds: ['task-2']
    },
    'done': {
      id: 'done',
      title: 'Done',
      taskIds: []
    }
  });

  const handleDragEnd = (result: DropResult) => {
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

      // Update task status
      setTasks({
        ...tasks,
        [draggableId]: {
          ...tasks[draggableId],
          status: destination.droppableId as 'todo' | 'inprogress' | 'done'
        }
      });
    }
  };

  const handleCreateTask = (newTask: Omit<Task, 'id' | 'createdAt'>) => {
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
  };

  const getAgentName = (agentId: string): string => {
    const allAgents = Object.values(agents).flat();
    const agent = allAgents.find(a => a.id === agentId);
    return agent?.name || 'Unassigned';
  };

  return (
    <div className="mt-4 aspect-square bg-gray-900 border border-gray-700 rounded-lg p-3 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-300">Project Tasks</h3>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors flex items-center gap-1"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-3 gap-2 flex-1 overflow-hidden">
          {Object.values(columns).map(column => (
            <div key={column.id} className="bg-gray-800 rounded-lg p-2 flex flex-col h-full">
              <div className="mb-2 pb-2 border-b border-gray-700">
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
    </div>
  );
};

export default TaskBoard;
