# Mission Control Worker v2.0
## Dual-Provider AI Infrastructure with OpenRouter + Fireworks

### What's New
- **Primary Provider**: OpenRouter (cheaper, more models)
- **Fallback Provider**: Fireworks (if OpenRouter fails)
- **Task Context**: Agents now see their actual Action Items from the board
- **Smart Model Selection**: Different models for different roles
- **Cost Optimization**: ~30-50% cheaper than direct API access

### Model Assignments

#### High-Complexity Roles (Claude Opus)
- **William Parrish** (Chairman): Strategic decisions
- **Fred Smart** (Lead Dev): Architecture decisions  
- **Harper Quinn** (Architect): System design
- **Marty Kaan** (Consultant): Business strategy
- **Sergio Marquina** (CSO): Strategic planning

#### Standard Development (Claude Sonnet / GPT-4)
- **Bridget Thomas** (Frontend): UI/React work
- **Kori Willis** (Backend): API development
- **Maya Patel** (Full Stack): General development
- **Nicole Preston** (Product): Product decisions
- **Emma Rivers** (Marketing): Marketing strategy

#### Infrastructure (DeepSeek)
- **Milo Hoffman** (IT): Infrastructure management
- **Tess Morgan** (Infrastructure): System operations
- **Eli Chen** (DevOps): Deployment pipelines
- **Noah Kim** (R&D): Research tasks

#### Fast Response (Claude Haiku)
- **Taylor Monroe** (Assistant): Quick tasks
- **Nora Blake** (Tech Writer): Documentation

### Cost Breakdown

**OpenRouter Pricing (per million tokens):**
- Claude Opus: $15 input / $75 output (complex tasks)
- Claude Sonnet: $3 input / $15 output (standard tasks)
- Claude Haiku: $0.25 input / $1.25 output (fast responses)
- GPT-4 Turbo: $10 input / $30 output
- Llama 3 70B: $0.59 input / $0.79 output
- DeepSeek: $0.14 input / $0.28 output (cheapest!)

**Example Monthly Costs:**
- Heavy user (Fred): ~$5-10/month
- Standard user: ~$2-5/month
- Light user: <$1/month
- **Total for 24 agents**: ~$50-100/month

### Deployment Instructions

1. **Navigate to worker directory:**
   ```bash
   cd C:\Projects\mission-control-worker
   ```

2. **Run deployment script:**
   ```bash
   deploy.bat
   ```

3. **When prompted, enter:**
   - OpenRouter API key: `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`
   - Fireworks API key: (your existing key if you have one)

4. **Test the deployment:**
   ```bash
   curl https://mission-control-production.ryan-glomboske.workers.dev/health
   ```

### Task Context Integration

The worker now properly injects task context into agent prompts:

```javascript
// Tasks from the Action Items board are sent with each request
{
  message: "What are you working on?",
  tasks: [
    {
      id: 'task-1',
      title: 'Set up GitHub integration',
      description: 'Connect Mission Control to GitHub API',
      priority: 'high',
      status: 'todo'
    }
  ]
}

// Agent sees:
"Your current Action Items:
- [HIGH] Set up GitHub integration: Connect Mission Control to GitHub API
  Status: todo"
```

### Fallback Logic

If OpenRouter fails (rate limit, outage, etc.):
1. Worker automatically switches to Fireworks
2. Uses the fallback model defined for each agent
3. Logs the fallback event
4. Continues without interruption

### Testing Individual Agents

```bash
# Test Fred with a task question
curl -X POST https://mission-control-production.ryan-glomboske.workers.dev/chat/fred \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What action items do you have?",
    "tasks": [{
      "title": "Set up GitHub integration",
      "priority": "high",
      "status": "todo"
    }]
  }'
```

### Monitoring Costs

OpenRouter Dashboard: https://openrouter.ai/usage
- Shows cost per model
- Daily/weekly/monthly breakdowns
- Set spending limits if needed

### Environment Variables Required

In Cloudflare dashboard or via wrangler:
- `OPENROUTER_API_KEY`: Your OpenRouter API key
- `FIREWORKS_API_KEY`: Fireworks fallback key (optional)

### Next Steps

1. Deploy this worker
2. Update Dashboard.tsx to use the new endpoint
3. Test with Fred asking about his action items
4. Monitor costs in OpenRouter dashboard
5. Adjust model assignments based on usage patterns

---

**Created by Milo Hoffman**  
**Date: August 23, 2025**  
**Status: Ready for deployment**
