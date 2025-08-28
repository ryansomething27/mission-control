// OpenRouter Model Mappings - Created by Bridget
// Maps our friendly model names to OpenRouter API identifiers

export const modelMappings: Record<string, string> = {
  // Llama Models
  'Llama 3.3 70B': 'meta-llama/llama-3.3-70b-instruct',
  'LLaMA 3.3 70B Instruct': 'meta-llama/llama-3.3-70b-instruct',
  'LLaMA 4 Maverick': 'meta-llama/llama-3.1-405b-instruct', // Using 3.1 405B as closest
  
  // DeepSeek Models
  'DeepSeek-V3': 'deepseek/deepseek-chat',
  
  // Qwen Models
  'Qwen 2.5 Instruct': 'qwen/qwen-2.5-72b-instruct',
  'Qwen3 235B A22B': 'qwen/qwen-2.5-72b-instruct', // Using latest available
  'Qwen3 Coder 480B A35B': 'qwen/qwen-2.5-coder-32b-instruct',
  
  // Mixtral
  'Mixtral-8x22B': 'mistralai/mixtral-8x22b-instruct',
  
  // WizardCoder
  'WizardCoder-34B': 'microsoft/wizardlm-2-8x22b', // Using WizardLM as closest
  
  // Claude Models (for fallback)
  'Claude 3 Opus': 'anthropic/claude-3-opus',
  'Claude 3.5 Sonnet': 'anthropic/claude-3.5-sonnet',
  
  // GPT Models (for fallback)
  'GPT-4 Turbo': 'openai/gpt-4-turbo',
  'GPT-4o': 'openai/gpt-4o'
};

// Function to get OpenRouter model ID from friendly name
export function getOpenRouterModel(friendlyName: string): string {
  return modelMappings[friendlyName] || 'meta-llama/llama-3.3-70b-instruct'; // Default fallback
}

// Reverse mapping for display purposes
export function getFriendlyModelName(openRouterId: string): string {
  const entry = Object.entries(modelMappings).find(([_, id]) => id === openRouterId);
  return entry ? entry[0] : openRouterId;
}
