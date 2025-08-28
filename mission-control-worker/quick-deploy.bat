@echo off
echo =================================================
echo Mission Control Worker v2.0 - Quick Deploy
echo =================================================
echo.

echo Setting up environment variables...
echo.

echo Adding OpenRouter API key...
echo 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 | wrangler secret put OPENROUTER_API_KEY

echo.
echo Adding Fireworks API key (using existing)...
echo fw_3ZfJby7fsNeBZNehRur6XPrV | wrangler secret put FIREWORKS_API_KEY

echo.
echo Deploying to Cloudflare Workers...
wrangler deploy

echo.
echo =================================================
echo Deployment Complete!
echo =================================================
echo.
echo Test endpoints:
echo - Health: https://mission-control-production.ryan-glomboske.workers.dev/health
echo - Chat: https://mission-control-production.ryan-glomboske.workers.dev/chat/fred
echo.
echo Test locally with: test.html
echo.
pause
