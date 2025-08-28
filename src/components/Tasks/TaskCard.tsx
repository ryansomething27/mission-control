// TaskCard.tsx - Individual task card component
// Created by Milo Hoffman - August 21, 2025
// Updated by Bridget Thomas - August 24, 2025: Added edit functionality

import React, { useState } from 'react';
import { Task } from './TaskBoard';

interface TaskCardProps {
  task: Task;
  agentName: string;
  isDragging: boolean;
  onEdit?: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, agentName, isDragging, onEdit }) => {
  const [isHovered, setIsHovered] = useState(false);
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-500/10';
      case 'medium': return 'border-yellow-500 bg-yellow-500/10';
      case 'low': return 'border-green-500 bg-green-500/10';
      default: return 'border-gray-600';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-900/50';
      case 'medium': return 'text-yellow-400 bg-yellow-900/50';
      case 'low': return 'text-green-400 bg-green-900/50';
      default: return 'text-gray-400 bg-gray-800';
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    // Prevent edit from triggering during drag operations
    e.stopPropagation();
    if (onEdit && !isDragging) {
      onEdit();
    }
  };

  return (
    <div
      className={`bg-gray-900 border rounded-lg p-3 cursor-move transition-all relative ${
        getPriorityColor(task.priority)
      } ${
        isDragging ? 'shadow-lg opacity-90 rotate-2' : 'hover:shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Edit Icon (shows on hover) */}
      {isHovered && !isDragging && onEdit && (
        <button
          onClick={handleClick}
          className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors z-10"
          type="button"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      )}

      {/* Task Title */}
      <h5 className="text-sm font-medium text-gray-100 mb-1 line-clamp-2 pr-6">
        {task.title}
      </h5>
      
      {/* Task Description */}
      {task.description && (
        <p className="text-xs text-gray-400 mb-2 line-clamp-2">
          {task.description}
        </p>
      )}
      
      {/* Task Metadata */}
      <div className="flex items-center justify-between mt-2">
        {/* Assignee */}
        <div className="flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-[8px] font-bold text-white">
              {agentName.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <span className="text-xs text-gray-400 truncate max-w-[80px]">
            {agentName.split(' ')[0]}
          </span>
        </div>
        
        {/* Priority Badge */}
        <span className={`text-[10px] px-2 py-0.5 rounded-full ${getPriorityBadgeColor(task.priority)}`}>
          {task.priority.toUpperCase()}
        </span>
      </div>
    </div>
  );
};

export default TaskCard;
