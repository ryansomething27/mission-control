import React, { useEffect, useState } from 'react';
import { Agent } from '../api/agents';

interface VideoPanelProps {
  agent: Agent | null;
  videoMappings: Record<string, string>;
}

const VideoPanel: React.FC<VideoPanelProps> = ({ agent, videoMappings }) => {
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    if (agent && videoMappings[agent.id]) {
      setHasVideo(true);
    } else {
      setHasVideo(false);
    }
  }, [agent, videoMappings]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
  };

  return (
    <div className="bg-mission-card border border-mission-border rounded-lg p-2.5 w-full h-full flex items-center justify-center overflow-hidden">
      <div className="w-full h-full flex items-center justify-center">
        {agent ? (
          hasVideo ? (
            <video 
              key={agent.id}
              autoPlay 
              loop 
              muted 
              playsInline
              className="w-full h-full object-contain rounded"
            >
              <source src={videoMappings[agent.id]} type="video/mp4" />
            </video>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-800 text-white text-5xl font-bold rounded">
              {getInitials(agent.name)}
            </div>
          )
        ) : (
          <div className="text-5xl font-bold text-gray-600">MC</div>
        )}
      </div>
    </div>
  );
};

export default VideoPanel;
