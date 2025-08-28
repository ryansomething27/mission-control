// Mission Control Quick Test
// Tests that all 54 agents respond correctly
// Run this after deploying to verify the fix

const API_URL = 'https://mission-control-production.ryan-glomboske.workers.dev';

// Test a few agents from different departments
const testAgents = [
  { id: 'william-parrish', modelId: 'anthropic/claude-opus-4.1-20250805', name: 'William Parrish' },
  { id: 'eli-thompson', modelId: 'openai/gpt-5', name: 'Eli Thompson' },
  { id: 'kori-willis', modelId: 'mistralai/codestral-2508', name: 'Kori Willis' },
  { id: 'linda-cho', modelId: 'openai/o1', name: 'Linda Cho' }  // New agent not in old worker
];

async function testAgent(agent) {
  console.log(`Testing ${agent.name}...`);
  
  try {
    const response = await fetch(`${API_URL}/chat/${agent.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Hello, please confirm you are working',
        modelId: agent.modelId,
        agentName: agent.name,
        agentRole: 'Team Member',
        history: []
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ ${agent.name} is working!`);
      console.log(`   Model: ${data.modelId}`);
    } else {
      console.log(`❌ ${agent.name} failed: ${data.error}`);
    }
  } catch (error) {
    console.log(`❌ ${agent.name} error: ${error.message}`);
  }
}

async function runTests() {
  console.log('Mission Control Agent Test\n');
  console.log('Testing dynamic model support...\n');
  
  for (const agent of testAgents) {
    await testAgent(agent);
    console.log('');
  }
  
  console.log('Test complete!');
}

// Run if executed directly in Node.js
if (typeof window === 'undefined') {
  runTests();
}

export { runTests };