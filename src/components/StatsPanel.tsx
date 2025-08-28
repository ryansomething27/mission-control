import React from 'react';
import { Agent, getAllAgents } from '../api/agents';

interface StatsPanelProps {
  totalTokens: number;
  totalCost: number;
  responseTime: number;
  agentCosts: Record<string, number>;
  currentAgent?: Agent | null;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ 
  totalTokens, 
  totalCost, 
  responseTime, 
  agentCosts,
  currentAgent
}) => {
  const tokenPercent = Math.min((totalTokens / 1000000) * 100, 100);

  const sortedAgentCosts = Object.entries(agentCosts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="p-2.5 overflow-y-auto h-full">
      {/* Header */}
      <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 mb-2 text-sm font-semibold text-mission-blue">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />
        System Stats
      </div>

      {/* Tokens */}
      <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 mb-2">
        <div className="text-[10px] text-gray-500 uppercase mb-1.5">Tokens</div>
        <div className="text-lg font-semibold text-gray-300">
          {totalTokens.toLocaleString()}
        </div>
        <div className="w-full h-1 bg-mission-border rounded mt-1.5 overflow-hidden">
          <div 
            className="h-full bg-mission-blue rounded transition-all duration-300"
            style={{ width: `${tokenPercent}%` }}
          />
        </div>
      </div>

      {/* Current Agent */}
      {currentAgent && (
        <>
          <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 mb-2">
            <div className="text-[10px] text-gray-500 uppercase mb-1.5">Agent</div>
            <div className="text-sm font-semibold text-gray-300">
              {currentAgent.name}
            </div>
            <div className="text-[10px] text-gray-400 mt-0.5">
              {currentAgent.role}
            </div>
            <div className="text-[10px] text-mission-blue mt-0.5">
              {currentAgent.model}
            </div>
            <div className="text-[10px] text-green-500 mt-1">
              {currentAgent.inputCost === 0 ? 'FREE' : 
               currentAgent.inputCost !== undefined && currentAgent.inputCost !== null ? 
                 `${currentAgent.inputCost >= 1 ? currentAgent.inputCost.toFixed(1) : currentAgent.inputCost.toFixed(2)}/1M tokens` : 
                 'N/A'
              }
            </div>
          </div>
          
          {/* Department */}
          <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 mb-2">
            <div className="text-[10px] text-gray-500 uppercase mb-1.5">Department</div>
            <div className="text-sm font-semibold text-gray-300">
              {currentAgent.department}
            </div>
          </div>
          
          {/* Reports To */}
          {currentAgent.reportsTo && (
            <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 mb-2">
              <div className="text-[10px] text-gray-500 uppercase mb-1.5">Reports To</div>
              <div className="text-sm font-semibold text-gray-300">
                {currentAgent.reportsTo === 'ryan' ? 'Ryan Glomboske (CEO)' : 
                 getAllAgents().find(a => a.id === currentAgent.reportsTo)?.name || currentAgent.reportsTo}
              </div>
            </div>
          )}
        </>
      )}

      {/* Response */}
      <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 mb-2">
        <div className="text-[10px] text-gray-500 uppercase mb-1.5">Response</div>
        <div className="text-lg font-semibold text-gray-300">
          {responseTime}<span className="text-[10px] text-gray-600 ml-1">ms</span>
        </div>
      </div>

      {/* Top Costs */}
      {sortedAgentCosts.length > 0 && (
        <div className="bg-mission-card border border-mission-border rounded-lg p-2.5">
          <div className="text-[10px] text-gray-500 uppercase mb-2">Top Costs</div>
          {sortedAgentCosts.map(([agent, cost]) => (
            <div key={agent} className="flex justify-between py-1 border-b border-gray-800 text-[11px] last:border-b-0">
              <span className="text-gray-500">{agent}</span>
              <span className="text-green-500 font-semibold">${cost.toFixed(4)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatsPanel;
