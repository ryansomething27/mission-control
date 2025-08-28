import React, { useState, useRef, useEffect } from 'react';
import { Agent } from '../api/agents';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

interface ChatWindowProps {
  currentAgent: Agent | null;
  conversationHistory: Message[];
  onSendMessage: (message: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  currentAgent, 
  conversationHistory, 
  onSendMessage 
}) => {
  const [inputValue, setInputValue] = useState('');
  const chatAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Scroll to bottom on new messages
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }
  }, [conversationHistory]);

  const handleSubmit = () => {
    if (inputValue.trim() && currentAgent) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const lineHeight = 20; // Approximate line height
      const maxLines = 4;
      const maxHeight = lineHeight * maxLines;
      textareaRef.current.style.height = Math.min(scrollHeight, maxHeight) + 'px';
    }
  }, [inputValue]);

  const getMessageName = (role: string) => {
    if (role === 'user') return 'You';
    if (role === 'system') return 'System';
    return currentAgent?.name || 'Assistant';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Chat Card - fills available space */}
      <div className="bg-mission-card border border-mission-border rounded-lg p-4 flex-1 flex flex-col mb-2">
        <div className="flex-1 overflow-y-auto" ref={chatAreaRef}>
          {conversationHistory.length === 0 && currentAgent ? (
            <div className="animate-fadeIn">
              <div className="flex items-center mb-1.5">
                <span className="font-semibold text-sm text-mission-blue mr-2.5">
                  {currentAgent.name}
                </span>
                <span className="text-xs text-gray-600">Now</span>
              </div>
              <div className="text-sm leading-relaxed text-gray-300">
                Hello! I'm {currentAgent.name}, {currentAgent.role}. How can I help you today?
              </div>
            </div>
          ) : conversationHistory.length === 0 ? (
            <div className="text-sm text-gray-500">
              Select an agent to start chatting
            </div>
          ) : (
            conversationHistory.map((message, index) => (
              <div key={index} className="mb-3 animate-fadeIn">
                <div className="flex items-center mb-1">
                  <span className={`font-semibold text-[13px] mr-2 ${
                    message.role === 'user' ? 'text-green-500' : 'text-mission-blue'
                  }`}>
                    {getMessageName(message.role)}
                  </span>
                  <span className="text-[10px] text-gray-600">
                    {message.timestamp || new Date().toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
                <div className="text-[13px] leading-relaxed text-gray-300">
                  {message.content}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Input Card - Separate below */}
      <div className="bg-mission-card border border-mission-border rounded-lg p-2.5">
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={!currentAgent}
            placeholder={currentAgent ? `Message ${currentAgent.name}...` : 'Select an agent to start chatting'}
            className="flex-1 px-2.5 py-2 bg-[#222] border border-[#444] text-gray-300 rounded text-[13px] outline-none focus:border-mission-blue disabled:opacity-50 disabled:cursor-not-allowed resize-none overflow-y-auto"
            style={{ minHeight: '36px' }}
            rows={1}
          />
          <button
            onClick={handleSubmit}
            disabled={!currentAgent || !inputValue.trim()}
            className="w-10 h-10 bg-mission-blue rounded flex items-center justify-center hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg 
              className="w-[18px] h-[18px] text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M14 5l7 7m0 0l-7 7m7-7H3" 
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
