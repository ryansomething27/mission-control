@echo off
echo Deploying Mission Control Worker v2.0...
echo.

echo Setting OpenRouter API key...
wrangler secret put OPENROUTER_API_KEY
echo.

echo Setting Fireworks API key (if you have one for fallback)...
wrangler secret put FIREWORKS_API_KEY
echo.

echo Deploying to Cloudflare...
wrangler deploy --env production

echo.
echo Deployment complete!
echo Test at: https://mission-control-production.ryan-glomboske.workers.dev/health
pause
