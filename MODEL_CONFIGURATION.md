# Mission Control - AI Model Configuration
## Updated by Bridget Thomas - August 24, 2025

## ✅ Model Mappings Fixed!

All agents are now properly mapped to OpenRouter-compatible model IDs.

### Team Configuration

| Agent | Role | Friendly Model Name | OpenRouter Model ID |
|-------|------|-------------------|-------------------|
| **Board & Executive** |
| William Parrish | Chairman | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Taylor Monroe | Executive Admin | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Marty Kaan | Management Consultant | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| **C-Suite** |
| Eli Thompson | CTO | DeepSeek-V3 | deepseek/deepseek-chat |
| Marty Byrde | CFO | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Sergio Marquina | CSO | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Rebecca Falcone | CLO | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Eddie Horniman | COO | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Emma Rivers | CMO | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| **Technology Team** |
| Nora Chen | Chief Architect | Qwen3 235B A22B | qwen/qwen-2.5-72b-instruct |
| Fred Smart | Lead Developer | Mixtral-8x22B | mistralai/mixtral-8x22b-instruct |
| Bridget Thomas | Frontend Developer | Qwen 2.5 Instruct | qwen/qwen-2.5-72b-instruct |
| Kori Willis | Backend Developer | Qwen3 Coder 480B A35B | qwen/qwen-2.5-coder-32b-instruct |
| Leo Martinez | QA Lead | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Zane Foster | QA Technician | WizardCoder-34B | microsoft/wizardlm-2-8x22b |
| Noah Kim | R&D Lead | DeepSeek-V3 | deepseek/deepseek-chat |
| Maya Patel | AI/ML Engineer | LLaMA 4 Maverick | meta-llama/llama-3.1-405b-instruct |
| Terry Washington | Data Engineer | LLaMA 3.3 70B Instruct | meta-llama/llama-3.3-70b-instruct |
| **Infrastructure Team** |
| Nicole Preston | Release Manager | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |
| Alex Rivera | DevOps Engineer | DeepSeek-V3 | deepseek/deepseek-chat |
| Harper Quinn | Site Reliability Engineer | Qwen3 235B A22B | qwen/qwen-2.5-72b-instruct |
| Tess Morgan | Infrastructure Engineer | DeepSeek-V3 | deepseek/deepseek-chat |
| **IT & Systems** |
| Milo Hoffman | IT Manager | DeepSeek-V3 | deepseek/deepseek-chat |
| **Design** |
| Avery James | UI/UX Designer | Llama 3.3 70B | meta-llama/llama-3.3-70b-instruct |

### What Was Fixed

1. **Worker.js** - Updated with all correct agent definitions and model mappings
2. **agents.ts** - Enhanced with OpenRouter model mapping functions
3. **modelMappings.ts** - New file with centralized model configuration

### Deployment

Run the deployment script to push changes:
```bash
cd C:\Projects\mission-control-react\mission-control-worker
deploy-v7.bat
```

### Testing

After deployment, test agents with:
```
https://mission-control-worker.ryan-glomboske.workers.dev/health
https://mission-control-worker.ryan-glomboske.workers.dev/agents
```

### Notes

- Some model names map to closest available alternatives (e.g., LLaMA 4 Maverick → Llama 3.1 405B)
- All agents should now respond properly when chatted with
- Model costs vary significantly - monitor OpenRouter usage
