# Nova Facebook Checker Bot

Telegram bot: @NovaFacebookCheckerBot

## Current features
- Validate Facebook and fb.com URL formats.
- Check public URL reachability and report HTTP status.
- Report basic redirects.
- Telegram commands: /start, /help, /check.

## Important limitations
This bot does not log in to Facebook, collect passwords, inspect private profiles, bypass checkpoints, or determine hidden account status. Facebook may block automated requests or require login. An HTTP status, login page, timeout, or redirect cannot establish that an account is disabled, checkpointed, deleted, or recoverable.

## Deploy on Railway
1. Connect this GitHub repository to a Railway project.
2. Set the service Root Directory to `/facebook-checker-bot`.
3. Set the secret environment variable `BOT_TOKEN` to the token from @BotFather.
4. Use `npm start` as the start command (Railway can also detect package.json).
5. Deploy and check runtime logs for "Nova Facebook Checker is running."

Never commit your actual bot token to GitHub or send it in chat.
