/**
 * Mission Control Worker v4.0 - PRODUCTION (DEBUG VERSION)
 * Let's see what environment variables are actually available
 * Updated by Kori Willis - August 23, 2025
 */

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Content-Type': 'application/json'
    };

    const url = new URL(request.url);
    
    // DEBUG: Let's see what we actually have
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ 
        status: 'debug',
        env_keys: Object.keys(env),
        has_firebase_project: !!env.FIREBASE_PROJECT_ID,
        has_firebase_api: !!env.FIREBASE_API_KEY,
        has_openrouter: !!env.OPENROUTER_API_KEY,
        firebase_project_value: env.FIREBASE_PROJECT_ID ? 'set' : 'missing',
        firebase_api_value: env.FIREBASE_API_KEY ? 'set' : 'missing'
      }), { headers: corsHeaders });
    }

    return new Response(JSON.stringify({ 
      error: 'Debug mode - check /health endpoint' 
    }), { 
      status: 200,
      headers: corsHeaders 
    });
  }
};
