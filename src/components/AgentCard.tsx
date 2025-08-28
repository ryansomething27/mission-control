import React from 'react';
import { Agent } from '../api/agents';

interface AgentCardProps {
  agent: Agent;
  isSelected: boolean;
  onClick: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent, isSelected, onClick }) => {
  // Format cost display
  const getCostDisplay = () => {
    if (agent.inputCost === undefined || agent.inputCost === null) return '';
    if (agent.inputCost === 0) return 'FREE';
    if (agent.inputCost >= 1) return `${agent.inputCost.toFixed(1)}/1M`;
    return `${agent.inputCost.toFixed(2)}/1M`;
  };

  // Get hierarchy indicator
  const getHierarchyIndicator = () => {
    if (agent.reportsTo) return '└─';
    return '';
  };

  return (
    <div
      className={`p-2 mb-1.5 rounded border cursor-pointer transition-all
        ${isSelected 
          ? 'bg-mission-selected border-mission-blue' 
          : 'bg-[#222] border-[#444] hover:bg-[#2a2a2a] hover:border-mission-blue'
        }`}
      onClick={onClick}
    >
      <div className="flex items-start">
        {agent.reportsTo && (
          <span className="text-[10px] text-gray-600 mr-1">{getHierarchyIndicator()}</span>
        )}
        <div className="flex-1">
          <div className="font-semibold text-[13px] mb-0.5">{agent.name}</div>
          <div className="text-[10px] text-gray-500">{agent.role}</div>
        </div>
      </div>
    </div>
  );
};

export default AgentCard;