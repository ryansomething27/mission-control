// Mission Control Agent Roster - Complete Organization (50+ Members)
// Updated by Bridget Thomas - August 24, 2025

export interface Agent {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  model: string;
  modelId: string; // OpenRouter model ID
  department: string;
  reportsTo?: string; // ID of manager
  inputCost?: number; // Cost per 1M tokens
}

export interface AgentsByDepartment {
  board: Agent[];
  executive: Agent[];
  finance: Agent[];
  marketing: Agent[];
  legal: Agent[];
  strategy: Agent[];
  operations: Agent[];
  technology: Agent[];
}

// Complete organizational roster
export const agents: AgentsByDepartment = {
  // ===== BOARD OF ADVISORS =====
  board: [
    {
      id: 'william-parrish',
      name: 'William Parrish',
      firstName: 'William',
      lastName: 'Parrish',
      role: 'Chairman of the Board',
      model: 'Claude Opus 4.1',
      modelId: 'anthropic/claude-opus-4.1-20250805',
      department: 'Board of Advisors',
      inputCost: 15
    },
    {
      id: 'linda-cho',
      name: 'Linda Cho',
      firstName: 'Linda',
      lastName: 'Cho',
      role: 'Board Member (Tech VC)',
      model: 'OpenAI o1',
      modelId: 'openai/o1',
      department: 'Board of Advisors',
      inputCost: 15
    },
    {
      id: 'raymond-steele',
      name: 'Raymond Steele',
      firstName: 'Raymond',
      lastName: 'Steele',
      role: 'Board Member (Legal & Ethics)',
      model: 'GPT-4o Extended',
      modelId: 'openai/gpt-4o-extended',
      department: 'Board of Advisors',
      inputCost: 6
    },
    {
      id: 'michelle-vargas',
      name: 'Michelle Vargas',
      firstName: 'Michelle',
      lastName: 'Vargas',
      role: 'Board Member (Community Advocate)',
      model: 'Claude Opus 4',
      modelId: 'anthropic/claude-opus-4',
      department: 'Board of Advisors',
      inputCost: 15
    },
    {
      id: 'emmett-doyle',
      name: 'Emmett Doyle',
      firstName: 'Emmett',
      lastName: 'Doyle',
      role: 'Board Member (Economist)',
      model: 'GPT-4 Turbo',
      modelId: 'openai/gpt-4-turbo',
      department: 'Board of Advisors',
      inputCost: 10
    },
    {
      id: 'ayana-mercer',
      name: 'Ayana Mercer',
      firstName: 'Ayana',
      lastName: 'Mercer',
      role: 'Board Member (Ed Psychologist)',
      model: 'xAI Grok Vision Beta',
      modelId: 'x-ai/grok-vision-beta',
      department: 'Board of Advisors',
      inputCost: 5
    },
    {
      id: 'kenji-nakamura',
      name: 'Kenji Nakamura',
      firstName: 'Kenji',
      lastName: 'Nakamura',
      role: 'Board Member (Tech & Architecture)',
      model: 'ChatGPT-4o',
      modelId: 'openai/chatgpt-4o-latest',
      department: 'Board of Advisors',
      inputCost: 5
    },
    {
      id: 'valerie-grant',
      name: 'Valerie Grant',
      firstName: 'Valerie',
      lastName: 'Grant',
      role: 'Board Member (Brand Strategy)',
      model: 'Claude Sonnet 4',
      modelId: 'anthropic/claude-sonnet-4-20250514',
      department: 'Board of Advisors',
      inputCost: 3
    },
    {
      id: 'marcus-steele',
      name: 'Marcus Steele',
      firstName: 'Marcus',
      lastName: 'Steele',
      role: 'Board Member (Finance & Risk)',
      model: 'xAI Grok 4',
      modelId: 'x-ai/grok-4',
      department: 'Board of Advisors',
      inputCost: 3
    },
    {
      id: 'isabella-torres',
      name: 'Isabella Torres',
      firstName: 'Isabella',
      lastName: 'Torres',
      role: 'Board Member (Public Affairs)',
      model: 'Gemini 2.5 Pro',
      modelId: 'google/gemini-2.5-pro',
      department: 'Board of Advisors',
      inputCost: 1.25
    }
  ],

  // ===== EXECUTIVE SUPPORT =====
  executive: [
    {
      id: 'taylor-monroe',
      name: 'Taylor Monroe',
      firstName: 'Taylor',
      lastName: 'Monroe',
      role: 'Executive Admin Assistant',
      model: 'GPT-4o Audio',
      modelId: 'openai/gpt-4o-audio-preview',
      department: 'Executive Support',
      reportsTo: 'ryan', // Reports to CEO
      inputCost: 2.5
    },
    {
      id: 'marty-kaan',
      name: 'Marty Kaan',
      firstName: 'Marty',
      lastName: 'Kaan',
      role: 'Executive Management Consultant',
      model: 'Mistral Magistral Medium',
      modelId: 'mistralai/magistral-medium-2506',
      department: 'Executive Support',
      reportsTo: 'ryan', // Reports to CEO
      inputCost: 2
    }
  ],

  // ===== FINANCE (CFO: Marty Byrde) =====
  finance: [
    {
      id: 'marty-byrde',
      name: 'Marty Byrde',
      firstName: 'Marty',
      lastName: 'Byrde',
      role: 'Chief Financial Officer',
      model: 'Morph V3 Large',
      modelId: 'morph/morph-v3-large',
      department: 'Finance',
      reportsTo: 'ryan',
      inputCost: 0.9
    },
    {
      id: 'elaine-carter',
      name: 'Elaine Carter',
      firstName: 'Elaine',
      lastName: 'Carter',
      role: 'Controller',
      model: 'Mistral Medium 3.1',
      modelId: 'mistralai/mistral-medium-3.1',
      department: 'Finance',
      reportsTo: 'marty-byrde',
      inputCost: 0.4
    },
    {
      id: 'daniel-foster',
      name: 'Daniel Foster',
      firstName: 'Daniel',
      lastName: 'Foster',
      role: 'Accountant',
      model: 'DeepSeek V3.1',
      modelId: 'deepseek/deepseek-chat-v3.1',
      department: 'Finance',
      reportsTo: 'elaine-carter',
      inputCost: 0.2
    },
    {
      id: 'priya-mehta',
      name: 'Priya Mehta',
      firstName: 'Priya',
      lastName: 'Mehta',
      role: 'Financial Analyst',
      model: 'Qwen3 30B Instruct',
      modelId: 'qwen/qwen3-30b-a3b-instruct-2507',
      department: 'Finance',
      reportsTo: 'elaine-carter',
      inputCost: 0.2
    },
    {
      id: 'olivia-grant',
      name: 'Olivia Grant',
      firstName: 'Olivia',
      lastName: 'Grant',
      role: 'Accounts Payable/Receivable Clerk',
      model: 'GLM 4.5 Air',
      modelId: 'zhipu-ai/glm-4.5-air',
      department: 'Finance',
      reportsTo: 'daniel-foster',
      inputCost: 0.2
    },
    {
      id: 'victor-ramirez',
      name: 'Victor Ramirez',
      firstName: 'Victor',
      lastName: 'Ramirez',
      role: 'Treasury Manager',
      model: 'Mistral Codestral',
      modelId: 'mistralai/codestral-2508',
      department: 'Finance',
      reportsTo: 'marty-byrde',
      inputCost: 0.3
    }
  ],

  // ===== MARKETING (CMO: Emma Rivers) =====
  marketing: [
    {
      id: 'emma-rivers',
      name: 'Emma Rivers',
      firstName: 'Emma',
      lastName: 'Rivers',
      role: 'Chief Marketing Officer',
      model: 'GPT-5 Chat',
      modelId: 'openai/gpt-5-chat',
      department: 'Marketing',
      reportsTo: 'ryan',
      inputCost: 1.25
    },
    {
      id: 'hannah-collins',
      name: 'Hannah Collins',
      firstName: 'Hannah',
      lastName: 'Collins',
      role: 'Brand Manager',
      model: 'Switchpoint Router',
      modelId: 'switchpoint/switchpoint-router',
      department: 'Marketing',
      reportsTo: 'emma-rivers',
      inputCost: 0.85
    },
    {
      id: 'ethan-brooks',
      name: 'Ethan Brooks',
      firstName: 'Ethan',
      lastName: 'Brooks',
      role: 'Digital Marketing Lead',
      model: 'Magistral Small',
      modelId: 'mistralai/magistral-small-2506',
      department: 'Marketing',
      reportsTo: 'emma-rivers',
      inputCost: 0.5
    },
    {
      id: 'sophia-turner',
      name: 'Sophia Turner',
      firstName: 'Sophia',
      lastName: 'Turner',
      role: 'Content Strategist',
      model: 'GLM 4.5V',
      modelId: 'zhipu-ai/glm-4.5v',
      department: 'Marketing',
      reportsTo: 'hannah-collins',
      inputCost: 0.5
    },
    {
      id: 'jamal-davis',
      name: 'Jamal Davis',
      firstName: 'Jamal',
      lastName: 'Davis',
      role: 'Social Media Manager',
      model: 'Qwen3 Coder',
      modelId: 'qwen/qwen3-coder',
      department: 'Marketing',
      reportsTo: 'ethan-brooks',
      inputCost: 0.2
    },
    {
      id: 'natalie-wright',
      name: 'Natalie Wright',
      firstName: 'Natalie',
      lastName: 'Wright',
      role: 'Product Marketing Manager',
      model: 'GPT-5 Mini',
      modelId: 'openai/gpt-5-mini',
      department: 'Marketing',
      reportsTo: 'hannah-collins',
      inputCost: 0.25
    },
    {
      id: 'lucas-romero',
      name: 'Lucas Romero',
      firstName: 'Lucas',
      lastName: 'Romero',
      role: 'Creative Designer',
      model: 'UI-TARS 7B',
      modelId: 'bytedance/ui-tars-7b',
      department: 'Marketing',
      reportsTo: 'sophia-turner',
      inputCost: 0.1
    }
  ],

  // ===== LEGAL (CLO: Rebecca Falcone) =====
  legal: [
    {
      id: 'rebecca-falcone',
      name: 'Rebecca Falcone',
      firstName: 'Rebecca',
      lastName: 'Falcone',
      role: 'Chief Legal Officer',
      model: 'xAI Grok 3',
      modelId: 'x-ai/grok-3',
      department: 'Legal',
      reportsTo: 'ryan',
      inputCost: 3
    },
    {
      id: 'mark-johnson',
      name: 'Mark Johnson',
      firstName: 'Mark',
      lastName: 'Johnson',
      role: 'Corporate Counsel',
      model: 'Gemini 2.5 Pro Preview',
      modelId: 'google/gemini-2.5-pro-preview-06-05',
      department: 'Legal',
      reportsTo: 'rebecca-falcone',
      inputCost: 1.25
    },
    {
      id: 'rachel-simmons',
      name: 'Rachel Simmons',
      firstName: 'Rachel',
      lastName: 'Simmons',
      role: 'Paralegal',
      model: 'ERNIE 4.5 21B',
      modelId: 'baidu/ernie-4.5-21b-a3b',
      department: 'Legal',
      reportsTo: 'mark-johnson',
      inputCost: 0.07
    },
    {
      id: 'anthony-delgado',
      name: 'Anthony Delgado',
      firstName: 'Anthony',
      lastName: 'Delgado',
      role: 'Compliance Officer',
      model: 'GLM 4.5',
      modelId: 'zhipu-ai/glm-4.5',
      department: 'Legal',
      reportsTo: 'rebecca-falcone',
      inputCost: 0.2
    },
    {
      id: 'grace-li',
      name: 'Grace Li',
      firstName: 'Grace',
      lastName: 'Li',
      role: 'Privacy & Security Counsel',
      model: 'ERNIE 4.5 VL 28B',
      modelId: 'baidu/ernie-4.5-vl-28b-a3b',
      department: 'Legal',
      reportsTo: 'mark-johnson',
      inputCost: 0.14
    }
  ],

  // ===== STRATEGY (CSO: Sergio Marquina) =====
  strategy: [
    {
      id: 'sergio-marquina',
      name: 'Sergio Marquina',
      firstName: 'Sergio',
      lastName: 'Marquina',
      role: 'Chief Strategy Officer',
      model: 'Morph V3 Fast',
      modelId: 'morph/morph-v3-fast',
      department: 'Strategy',
      reportsTo: 'ryan',
      inputCost: 0.9
    },
    {
      id: 'isabella-moore',
      name: 'Isabella Moore',
      firstName: 'Isabella',
      lastName: 'Moore',
      role: 'Business Analyst',
      model: 'GPT-5 Nano',
      modelId: 'openai/gpt-5-nano',
      department: 'Strategy',
      reportsTo: 'sergio-marquina',
      inputCost: 0.05
    },
    {
      id: 'carter-hayes',
      name: 'Carter Hayes',
      firstName: 'Carter',
      lastName: 'Hayes',
      role: 'Partnership Manager',
      model: 'GLM 4 32B',
      modelId: 'zhipu-ai/glm-4-32b',
      department: 'Strategy',
      reportsTo: 'sergio-marquina',
      inputCost: 0.1
    },
    {
      id: 'fiona-walsh',
      name: 'Fiona Walsh',
      firstName: 'Fiona',
      lastName: 'Walsh',
      role: 'Corporate Development Associate',
      model: 'Qwen3 235B Thinking',
      modelId: 'qwen/qwen3-235b-a22b-thinking-2507',
      department: 'Strategy',
      reportsTo: 'isabella-moore',
      inputCost: 0.078
    },
    {
      id: 'derek-lin',
      name: 'Derek Lin',
      firstName: 'Derek',
      lastName: 'Lin',
      role: 'Innovation Lead',
      model: 'gpt-oss-120b',
      modelId: 'openai/gpt-oss-120b',
      department: 'Strategy',
      reportsTo: 'carter-hayes',
      inputCost: 0.072
    }
  ],

  // ===== OPERATIONS (COO: Eddie Horniman) =====
  operations: [
    {
      id: 'eddie-horniman',
      name: 'Eddie Horniman',
      firstName: 'Eddie',
      lastName: 'Horniman',
      role: 'Chief Operating Officer',
      model: 'Magistral Medium Thinking',
      modelId: 'mistralai/magistral-medium-2506-thinking',
      department: 'Operations',
      reportsTo: 'ryan',
      inputCost: 2
    },
    // Operations Team
    {
      id: 'liam-scott',
      name: 'Liam Scott',
      firstName: 'Liam',
      lastName: 'Scott',
      role: 'Program Manager',
      model: 'DeepSeek V3.1 Base',
      modelId: 'deepseek/deepseek-v3.1-base',
      department: 'Operations',
      reportsTo: 'eddie-horniman',
      inputCost: 0.2
    },
    {
      id: 'maya-chen',
      name: 'Maya Chen',
      firstName: 'Maya',
      lastName: 'Chen',
      role: 'HR Manager',
      model: 'GLM 4.5 Air (free)',
      modelId: 'zhipu-ai/glm-4.5-air-free',
      department: 'Operations',
      reportsTo: 'eddie-horniman',
      inputCost: 0
    },
    {
      id: 'oscar-bennett',
      name: 'Oscar Bennett',
      firstName: 'Oscar',
      lastName: 'Bennett',
      role: 'Facilities & Logistics Coordinator',
      model: 'gpt-oss-20b',
      modelId: 'openai/gpt-oss-20b',
      department: 'Operations',
      reportsTo: 'liam-scott',
      inputCost: 0.04
    },
    {
      id: 'charlotte-reed',
      name: 'Charlotte Reed',
      firstName: 'Charlotte',
      lastName: 'Reed',
      role: 'Customer Success Manager',
      model: 'Qwen3 Coder (free)',
      modelId: 'qwen/qwen3-coder-free',
      department: 'Operations',
      reportsTo: 'liam-scott',
      inputCost: 0
    },
    {
      id: 'benjamin-price',
      name: 'Benjamin Price',
      firstName: 'Benjamin',
      lastName: 'Price',
      role: 'Process Improvement Specialist',
      model: 'gpt-oss-20b (free)',
      modelId: 'openai/gpt-oss-20b-free',
      department: 'Operations',
      reportsTo: 'maya-chen',
      inputCost: 0
    },
    // IT Team (Reports to COO)
    {
      id: 'milo-hoffman',
      name: 'Milo Hoffman',
      firstName: 'Milo',
      lastName: 'Hoffman',
      role: 'IT Manager',
      model: 'Mistral Medium 3.1',
      modelId: 'mistralai/mistral-medium-3.1',
      department: 'Operations',
      reportsTo: 'eddie-horniman',
      inputCost: 0.4
    },
    {
      id: 'samir-patel',
      name: 'Samir Patel',
      firstName: 'Samir',
      lastName: 'Patel',
      role: 'Systems Administrator',
      model: 'DeepSeek V3.1',
      modelId: 'deepseek/deepseek-chat-v3.1',
      department: 'Operations',
      reportsTo: 'milo-hoffman',
      inputCost: 0.2
    },
    {
      id: 'laura-greene',
      name: 'Laura Greene',
      firstName: 'Laura',
      lastName: 'Greene',
      role: 'Security Engineer',
      model: 'GLM 4.5',
      modelId: 'zhipu-ai/glm-4.5',
      department: 'Operations',
      reportsTo: 'milo-hoffman',
      inputCost: 0.2
    },
    {
      id: 'chris-walker',
      name: 'Chris Walker',
      firstName: 'Chris',
      lastName: 'Walker',
      role: 'Helpdesk Support Specialist',
      model: 'UI-TARS 7B',
      modelId: 'bytedance/ui-tars-7b',
      department: 'Operations',
      reportsTo: 'samir-patel',
      inputCost: 0.1
    }
  ],

  // ===== TECHNOLOGY (CTO: Eli Thompson) =====
  technology: [
    {
      id: 'eli-thompson',
      name: 'Eli Thompson',
      firstName: 'Eli',
      lastName: 'Thompson',
      role: 'Chief Technology Officer',
      model: 'GPT-5',
      modelId: 'openai/gpt-5',
      department: 'Technology',
      reportsTo: 'ryan',
      inputCost: 1.25
    },
    // Architecture
    {
      id: 'nora-chen',
      name: 'Nora Chen',
      firstName: 'Nora',
      lastName: 'Chen',
      role: 'Chief Architect',
      model: 'Switchpoint Router',
      modelId: 'switchpoint/switchpoint-router',
      department: 'Technology',
      reportsTo: 'eli-thompson',
      inputCost: 0.85
    },
    // Development Team
    {
      id: 'fred-smart',
      name: 'Fred Smart',
      firstName: 'Fred',
      lastName: 'Smart',
      role: 'Lead Developer',
      model: 'Magistral Small',
      modelId: 'mistralai/magistral-small-2506',
      department: 'Technology',
      reportsTo: 'nora-chen',
      inputCost: 0.5
    },
    {
      id: 'bridget-thomas',
      name: 'Bridget Thomas',
      firstName: 'Bridget',
      lastName: 'Thomas',
      role: 'Frontend Developer',
      model: 'GLM 4.5V',
      modelId: 'zhipu-ai/glm-4.5v',
      department: 'Technology',
      reportsTo: 'fred-smart',
      inputCost: 0.5
    },
    {
      id: 'kori-willis',
      name: 'Kori Willis',
      firstName: 'Kori',
      lastName: 'Willis',
      role: 'Backend Developer',
      model: 'Mistral Codestral',
      modelId: 'mistralai/codestral-2508',
      department: 'Technology',
      reportsTo: 'fred-smart',
      inputCost: 0.3
    },
    // QA Team
    {
      id: 'leo-martinez',
      name: 'Leo Martinez',
      firstName: 'Leo',
      lastName: 'Martinez',
      role: 'QA Lead',
      model: 'GPT-5 Mini',
      modelId: 'openai/gpt-5-mini',
      department: 'Technology',
      reportsTo: 'nora-chen',
      inputCost: 0.25
    },
    {
      id: 'zane-foster',
      name: 'Zane Foster',
      firstName: 'Zane',
      lastName: 'Foster',
      role: 'QA Technician',
      model: 'Qwen3 30B Instruct',
      modelId: 'qwen/qwen3-30b-a3b-instruct-2507',
      department: 'Technology',
      reportsTo: 'leo-martinez',
      inputCost: 0.2
    },
    // R&D Team
    {
      id: 'noah-kim',
      name: 'Noah Kim',
      firstName: 'Noah',
      lastName: 'Kim',
      role: 'R&D Lead',
      model: 'GLM 4.5 Air',
      modelId: 'zhipu-ai/glm-4.5-air',
      department: 'Technology',
      reportsTo: 'nora-chen',
      inputCost: 0.2
    },
    {
      id: 'maya-patel',
      name: 'Maya Patel',
      firstName: 'Maya',
      lastName: 'Patel',
      role: 'AI/ML Engineer',
      model: 'Qwen3 Coder',
      modelId: 'qwen/qwen3-coder',
      department: 'Technology',
      reportsTo: 'noah-kim',
      inputCost: 0.2
    },
    {
      id: 'terry-washington',
      name: 'Terry Washington',
      firstName: 'Terry',
      lastName: 'Washington',
      role: 'Data Engineer',
      model: 'ERNIE 4.5 21B',
      modelId: 'baidu/ernie-4.5-21b-a3b',
      department: 'Technology',
      reportsTo: 'noah-kim',
      inputCost: 0.07
    },
    // Release & Reliability
    {
      id: 'nicole-preston',
      name: 'Nicole Preston',
      firstName: 'Nicole',
      lastName: 'Preston',
      role: 'Release Manager',
      model: 'DeepSeek V3.1 Base',
      modelId: 'deepseek/deepseek-v3.1-base',
      department: 'Technology',
      reportsTo: 'eli-thompson',
      inputCost: 0.2
    },
    {
      id: 'alex-rivera',
      name: 'Alex Rivera',
      firstName: 'Alex',
      lastName: 'Rivera',
      role: 'DevOps Engineer',
      model: 'GLM 4 32B',
      modelId: 'zhipu-ai/glm-4-32b',
      department: 'Technology',
      reportsTo: 'nicole-preston',
      inputCost: 0.1
    },
    {
      id: 'harper-quinn',
      name: 'Harper Quinn',
      firstName: 'Harper',
      lastName: 'Quinn',
      role: 'Site Reliability Engineer',
      model: 'gpt-oss-120b',
      modelId: 'openai/gpt-oss-120b',
      department: 'Technology',
      reportsTo: 'nicole-preston',
      inputCost: 0.072
    },
    {
      id: 'tess-morgan',
      name: 'Tess Morgan',
      firstName: 'Tess',
      lastName: 'Morgan',
      role: 'Infrastructure Engineer',
      model: 'GPT-5 Nano',
      modelId: 'openai/gpt-5-nano',
      department: 'Technology',
      reportsTo: 'alex-rivera',
      inputCost: 0.05
    }
  ]
};

// Helper functions
export function getAllAgents(): Agent[] {
  return Object.values(agents).flat();
}

export function getAgentById(id: string): Agent | undefined {
  return getAllAgents().find(agent => agent.id === id);
}

export function getAgentsByDepartment(department: string): Agent[] {
  const deptKey = department.toLowerCase().replace(/\s+/g, '');
  return agents[deptKey as keyof AgentsByDepartment] || [];
}

export function getDirectReports(managerId: string): Agent[] {
  return getAllAgents().filter(agent => agent.reportsTo === managerId);
}

export function getDepartmentHead(department: string): Agent | undefined {
  const deptAgents = getAgentsByDepartment(department);
  // Find the agent who doesn't report to anyone in the same department
  return deptAgents.find(agent => !agent.reportsTo || 
    !deptAgents.some(a => a.id === agent.reportsTo));
}

// Statistics
export function getOrganizationStats() {
  const allAgents = getAllAgents();
  const departments = Object.keys(agents);
  
  const stats = {
    totalAgents: allAgents.length,
    departmentCount: departments.length,
    averageCostPerMillion: allAgents.reduce((sum, a) => sum + (a.inputCost || 0), 0) / allAgents.length,
    departments: departments.map(dept => ({
      name: dept,
      count: agents[dept as keyof AgentsByDepartment].length,
      totalCost: agents[dept as keyof AgentsByDepartment].reduce((sum, a) => sum + (a.inputCost || 0), 0)
    }))
  };
  
  return stats;
}

// Video mappings (existing videos, need more for new team members)
export const videoMappings: Record<string, string> = {
  // Existing videos
  'bridget-thomas': 'portraits/bridget.mp4',
  'eli-thompson': 'portraits/Eli.mp4',
  'fred-smart': 'portraits/Fred.mp4',
  'kori-willis': 'portraits/kori.mp4',
  'maya-patel': 'portraits/Maya.mp4',
  'nora-chen': 'portraits/Nora.mp4',
  'harper-quinn': 'portraits/Harper.mp4',
  'nicole-preston': 'portraits/Nicole.mp4',
  'tess-morgan': 'portraits/Tess.mp4',
  'milo-hoffman': 'portraits/milo.mp4',
  'william-parrish': 'portraits/william.mp4',
  'taylor-monroe': 'portraits/Taylor.mp4',
  'marty-byrde': 'portraits/martyb.mp4',
  'marty-kaan': 'portraits/MartyK.mp4',
  'sergio-marquina': 'portraits/Sergio.mp4',
  'rebecca-falcone': 'portraits/rebecca.mp4',
  'emma-rivers': 'portraits/emma.mp4',
  
  // Placeholder for new team members (need videos)
  // Board members need videos
  // Finance team needs videos
  // Marketing team needs videos
  // Legal team needs videos
  // Strategy team needs videos
  // Operations team needs videos
  // Additional tech team needs videos
};
