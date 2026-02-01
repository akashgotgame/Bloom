# 🌸 Bloom Discord Bot

Companion bot for the Bloom content distribution platform.

## Commands

- `/bloom queue` — View your scheduled posts
- `/bloom schedule <content> <platforms> [time]` — Schedule a new post
- `/bloom status` — Check status of your posts

## Setup

1. Create a Discord application at https://discord.com/developers/applications
2. Add a bot to your application
3. Copy the bot token
4. Set environment variables:
   ```
   DISCORD_BOT_TOKEN=your-bot-token
   DISCORD_CLIENT_ID=your-client-id
   ```

5. Run the bot:
   ```bash
   npx ts-node bot/index.ts
   ```

## Invite URL

Replace `YOUR_CLIENT_ID`:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=2147485696&scope=bot%20applications.commands
```

## Future Features

- [ ] Post directly from Discord
- [ ] Inline buttons for platform selection
- [ ] Preview posts before scheduling
- [ ] Notifications when posts are published
- [ ] Analytics summaries
