import React, { useState, useEffect } from 'react';
import { agents, AgentsByDepartment, Agent, videoMappings, getAllAgents } from '../api/agents';
import { TaskService } from '../api/firestore';
import AgentCard from '../components/AgentCard';
import ChatWindow from '../components/ChatWindow';
import VideoPanel from '../components/VideoPanel';
import StatsPanel from '../components/StatsPanel';
import MonacoEditor from '../components/IDE/MonacoEditor';
import TaskBoard from '../components/Tasks/TaskBoard';

type DepartmentKey = keyof AgentsByDepartment;

const Dashboard: React.FC = () => {
  const [currentDepartment, setCurrentDepartment] = useState<DepartmentKey>('board');
  const [currentAgent, setCurrentAgent] = useState<Agent | null>(null);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const [conversationHistories, setConversationHistories] = useState<Record<string, any[]>>({});
  const [totalTokens, setTotalTokens] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [agentCosts, setAgentCosts] = useState<Record<string, number>>({});
  const [responseTime, setResponseTime] = useState(0);

  // Department display names
  const departmentNames: Record<DepartmentKey, string> = {
    board: 'Board of Advisors',
    executive: 'Executive Support',
    finance: 'Finance',
    marketing: 'Marketing',
    legal: 'Legal',
    strategy: 'Strategy',
    operations: 'Operations',
    technology: 'Technology'
  };

  // Initialize conversation histories for all agents
  useEffect(() => {
    const histories: Record<string, any[]> = {};
    getAllAgents().forEach(agent => {
      histories[agent.id] = [];
    });
    setConversationHistories(histories);
  }, []);

  const handleDepartmentClick = (department: DepartmentKey) => {
    setCurrentDepartment(department);
  };

  const handleAgentSelect = async (agent: Agent) => {
    setCurrentAgent(agent);
    
    // Load conversation history from backend
    try {
      const response = await fetch(`https://mission-control-production.ryan-glomboske.workers.dev/conversations/${agent.id}?limit=20`);
      if (response.ok) {
        const data = await response.json();
        if (data.messages && data.messages.length > 0) {
          setConversationHistories(prev => ({
            ...prev,
            [agent.id]: data.messages
          }));
          setConversationHistory(data.messages);
        } else {
          setConversationHistory(conversationHistories[agent.id] || []);
        }
      } else {
        setConversationHistory(conversationHistories[agent.id] || []);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
      setConversationHistory(conversationHistories[agent.id] || []);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!currentAgent) return;
    
    // Get agent's tasks to include in context
    const agentTasks = await TaskService.getAgentTasks(currentAgent.id);
    
    // Add user message to history
    const userMessage = { role: 'user', content: message };
    setConversationHistory(prev => [...prev, userMessage]);
    
    const startTime = Date.now();
    
    try {
      // Include tasks as separate field for proper context injection
      const response = await fetch(`https://mission-control-production.ryan-glomboske.workers.dev/chat/${currentAgent.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message,
          history: conversationHistories[currentAgent.id] || conversationHistory,
          tasks: agentTasks,  // Send tasks separately for worker to inject
          modelId: currentAgent.modelId,  // Pass the OpenRouter model ID
          agentName: currentAgent.name,
          agentRole: currentAgent.role
        })
      });

      const data = await response.json();
      const elapsed = Date.now() - startTime;
      setResponseTime(elapsed);
      
      if (data.success && data.response) {
        const assistantMessage = { role: 'assistant', content: data.response };
        setConversationHistory(prev => [...prev, assistantMessage]);
        
        // Update persistent history
        if (currentAgent) {
          setConversationHistories(prev => {
            const updated = { ...prev };
            updated[currentAgent.id] = [...(updated[currentAgent.id] || []), userMessage, assistantMessage];
            // Keep only last 20 messages
            if (updated[currentAgent.id].length > 20) {
              updated[currentAgent.id] = updated[currentAgent.id].slice(-20);
            }
            return updated;
          });
        }
        
        // Update stats
        if (data.usage) {
          setTotalTokens(prev => prev + (data.usage.total_tokens || 0));
          // Use the agent's actual inputCost per million tokens
          const tokensUsed = data.usage.total_tokens || 0;
          const costPerMillion = currentAgent.inputCost || 0;
          const cost = (tokensUsed / 1000000) * costPerMillion;
          setTotalCost(prev => prev + cost);
          
          setAgentCosts(prev => ({
            ...prev,
            [currentAgent.name]: (prev[currentAgent.name] || 0) + cost
          }));
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = { role: 'system', content: 'Connection error. Please try again.' };
      setConversationHistory(prev => [...prev, errorMessage]);
    }
  };

  // Get department stats
  const getDepartmentStats = (dept: DepartmentKey) => {
    const deptAgents = agents[dept];
    const avgCost = deptAgents.reduce((sum, a) => sum + (a.inputCost || 0), 0) / deptAgents.length;
    return {
      count: deptAgents.length,
      avgCost: avgCost.toFixed(2)
    };
  };

  return (
    <div className="grid h-screen" style={{ gridTemplateRows: '50% 50%', backgroundColor: 'white' }}>
      {/* TOP ROW */}
      <div className="grid" style={{ gridTemplateColumns: '15% 35% 35% 15%' }}>
        {/* LEFT PANEL - Departments & Agent Cards */}
        <div className="bg-mission-panel flex flex-col" style={{ minHeight: '100%', maxHeight: '65vh' }}>
          {/* Departments Section */}
          <div className="p-4 pb-2">
            <div className="text-xs text-gray-500 mb-2">DEPARTMENTS</div>
          {(Object.keys(agents) as DepartmentKey[]).map((department) => {
            const stats = getDepartmentStats(department);
            return (
              <button
                key={department}
                className={`w-full px-3 py-2 mb-2 text-sm rounded-md border transition-all text-left
                  ${currentDepartment === department 
                    ? 'bg-mission-selected border-mission-blue text-mission-blue' 
                    : 'bg-mission-card border-mission-border text-gray-300 hover:bg-gray-800 hover:border-mission-blue'
                  }`}
                onClick={() => handleDepartmentClick(department)}
              >
                <div className="flex justify-between items-center">
                  <span>{departmentNames[department]}</span>
                  <span className="text-xs opacity-60">{stats.count}</span>
                </div>
              </button>
            );
          })}
          </div>
          
          {/* Agent list - scrollable with more room */}
          <div className="px-4 pb-4 overflow-y-auto flex-1">
          <div className="text-xs text-gray-500 mb-2">
            Dept. Avg Cost: ${getDepartmentStats(currentDepartment).avgCost}/1M
          </div>
          {agents[currentDepartment].map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              isSelected={currentAgent?.id === agent.id}
              onClick={() => handleAgentSelect(agent)}
            />
          ))}
          </div>
        </div>

        {/* CHAT PANEL */}
        <div className="bg-mission-panel p-2.5">
          <ChatWindow
            currentAgent={currentAgent}
            conversationHistory={conversationHistory}
            onSendMessage={handleSendMessage}
          />
        </div>

        {/* VIDEO PANEL */}
        <div className="bg-mission-panel p-2.5">
          <VideoPanel 
            agent={currentAgent} 
            videoMappings={videoMappings}
          />
        </div>
        
        {/* STATS PANEL */}
        <div className="bg-mission-panel p-2.5">
          <StatsPanel
            totalTokens={totalTokens}
            totalCost={totalCost}
            responseTime={responseTime}
            agentCosts={agentCosts}
            currentAgent={currentAgent}
          />
        </div>
      </div>
      
      {/* BOTTOM ROW */}
      <div className="grid" style={{ gridTemplateColumns: '15% 35% 50%' }}>
        {/* Empty bottom-left */}
        <div className="bg-mission-panel">
          {/* Reserved for future features */}
        </div>
        
        {/* CODE EDITOR */}
        <div className="bg-mission-panel p-2.5">
          <MonacoEditor />
        </div>
        
        {/* TASK BOARD - spans right 50% */}
        <div className="bg-mission-panel p-2.5">
          <TaskBoard includeReviewColumn={true} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;