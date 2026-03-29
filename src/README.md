# Crypto Price Alert Bot

A production-ready Discord bot that monitors cryptocurrency prices via CoinGecko API and sends real-time alerts when prices cross user-defined thresholds.

## Features

- **Price Monitoring**: Check prices for any cryptocurrency supported by CoinGecko
- **Flexible Alerts**: Set alerts for price going **above** or **below** any USD threshold
- **Rich Notifications**: Beautiful embedded Discord messages with color coding (green for above, red for below)
- **Easy Commands**: Simple slash commands - no need to remember complex syntax
- **Persistent Storage**: Alerts saved to JSON file (no database required for MVP)
- **Multi-Crypto Support**: Bitcoin, Ethereum, Solana, and hundreds more
- **Error Handling**: Graceful fallback on API failures, rate limit handling, caching
- **Production Ready**: Proper logging, error handling, and easy deployment

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- Discord bot token ([Create a bot](https://discord.com/developers/applications))
- Discord server where you have Manage Server permissions

## Quick Start

### 1. Clone and Install

\`\`\`bash
git clone <your-repo-url>
cd crypto-price-alert-bot
npm install
\`\`\`

### 2. Configure Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to the **Bot** section
4. Click **Add Bot** and confirm
5. Under **Privileged Gateway Intents**, enable:
   - ✅ **Presence Intent**
   - ✅ **Server Members Intent**
   - ✅ **Message Content Intent** (optional, not needed for slash commands)
6. Click **Reset Token** and copy it (you'll need it in step 3)

### 3. Invite Bot to Server

1. In Developer Portal, go to **OAuth2** → **URL Generator**
2. Under **Scopes**, select:
   - ✅ **bot**
   - ✅ **applications.commands** (for slash commands)
3. Under **Bot Permissions**, select:
   - ✅ **Send Messages**
   - ✅ **Embed Links**
4. Copy the generated URL and open it in your browser
5. Select your server and authorize

### 4. Environment Configuration

Copy \`.env.example\` to \`.env\` and fill in the values:

\`\`\`bash
cp .env.example .env
\`\`\`

Edit \`.env\`:

\`\`\`env
# Required: Your Discord bot token
DISCORD_TOKEN=your_bot_token_here

# Required: Application ID (from Developer Portal > General Information)
DISCORD_CLIENT_ID=your_application_id_here

# Optional: Guild ID for instant command updates (during development)
# Get it by enabling Developer Mode in Discord, then right-click server → Copy ID
DISCORD_GUILD_ID=your_server_id_here

# Optional: Channel ID where alerts should be sent
# If not set, alerts go to the channel where the command was used
# ALERT_CHANNEL_ID=your_channel_id_here

# Optional: Check interval in milliseconds (default: 300000 = 5 minutes)
CHECK_INTERVAL_MS=300000
\`\`\`

### 5. Run the Bot

\`\`\`bash
# Production
npm start

# Development (with auto-reload on file changes)
npm run dev
\`\`\`

### 6. Using the Bot

Once the bot is running and online in your Discord server:

\`\`\`bash
# Set an alert for Bitcoin above $70,000
/watch btc 70000 above

# Set an alert for Ethereum below $3,000
/watch eth 3000 below

# List all your active alerts
/list

# Remove an alert by ID
/remove 1
\`\`\`

## Commands

| Command | Description | Parameters |
|---------|-------------|------------|
| \`/watch <crypto> <threshold> <above\|below>\` | Set a new price alert | \`crypto\`: CoinGecko ID or symbol (btc, eth, sol, etc.)<br>\`threshold\`: Price in USD (number)<br>\`direction\`: "above" or "below" |
| \`/list\` | List all active alerts | None |
| \`/remove <id>\` | Delete an alert by its ID | \`id\`: The alert ID from \`/list\` |

## Supported Cryptocurrencies

The bot automatically converts common symbols to CoinGecko IDs. Examples:

| Symbol | CoinGecko ID | Symbol | CoinGecko ID |
|--------|--------------|--------|--------------|
| BTC | bitcoin | SOL | solana |
| ETH | ethereum | AVAX | avalanche-2 |
| USDT | tether | MATIC | polygon-pos |
| BNB | binancecoin | LINK | chainlink |
| XRP | ripple | UNI | uniswap |
| ADA | cardano | LTC | litecoin |
| DOGE | dogecoin | DOT | polkadot |
| USDC | usd-coin | ATOM | cosmos |

Any cryptocurrency on CoinGecko is supported. Use the Coin name or standard symbol.

## How It Works

1. **Bot Startup**: Loads existing alerts from \`alerts.json\` file and registers slash commands
2. **Interval Loop**: Every 5 minutes (configurable), fetches current prices for all monitored cryptos
3. **Alert Check**: Compares current price with thresholds
4. **Notification**: If threshold is crossed, sends a rich embed to the alert channel and removes the alert
5. **Persistence**: Alerts are saved to \`alerts.json\` automatically

### Price Cache

The bot includes a 30-second in-memory cache to reduce API calls and improve performance. This means:
- Rapid successive commands won't spam the API
- If CoinGecko is temporarily unavailable, last known price is used (if cached)

## File Structure

\`\`\`
crypto-price-alert-bot/
├── index.js          # Main bot file (Discord client, commands, alert loop)
├── priceChecker.js   # CoinGecko API wrapper with caching
├── alerts.json       # Alert storage (auto-generated/updated)
├── package.json      # Dependencies and scripts
├── .env              # Your configuration (not in git!)
├── .env.example      # Configuration template
└── README.md         # This file
\`\`\`

## Deployment

### Option 1: Local Machine

1. Ensure Node.js 18+ is installed
2. Follow Quick Start steps 1-5
3. Keep the terminal open (the bot runs in the foreground)

**Tip**: Use \`screen\` or \`tmux\` on Linux/macOS to keep it running after closing SSH:
\`\`\`bash
screen -S crypto-bot
npm start
# Ctrl+A, then D to detach
\`\`\`

### Option 2: VPS (Recommended for Production)

1. Deploy code to your VPS (Git, SFTP, etc.)
2. SSH into server
3. Install Node.js if needed: \`curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs\`
4. Run \`npm ci --only=production\` (installs exact versions from package-lock.json)
5. Copy \`.env.example\` to \`.env\` and edit with your token
6. Use a process manager to keep it running:

**Using PM2 (recommended):**
\`\`\`bash
npm install -g pm2
pm2 start index.js --name crypto-bot
pm2 save
pm2 startup  # Auto-start on boot
\`\`\`

**Using systemd (alternative):**
\`\`\`bash
sudo nano /etc/systemd/system/crypto-bot.service
\`\`\`

Add this (adjust paths):
\`\`\`
[Unit]
Description=Crypto Price Alert Bot
After=network.target

[Service]
Type=simple
User=youruser
WorkingDirectory=/path/to/crypto-price-alert-bot
ExecStart=/usr/bin/node index.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
\`\`\`

Then:
\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl enable crypto-bot
sudo systemctl start crypto-bot
sudo systemctl status crypto-bot
\`\`\`

### Option 3: Docker

Create \`Dockerfile\` in project root:
\`\`\`dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
CMD ["node", "index.js"]
\`\`\`

Build and run:
\`\`\`bash
docker build -t crypto-bot .
docker run -d --name crypto-bot --restart unless-stopped --env-file .env crypto-bot
\`\`\`

## Troubleshooting

### Bot doesn't respond to commands

- **Check bot is online**: Look for green dot next to bot name in member list
- **Verify tokens**: Ensure \`DISCORD_TOKEN\` and \`DISCORD_CLIENT_ID\` are correct in \`.env\`
- **Bot permissions**: Bot needs **Send Messages** and **Embed Links** permissions
- **Slash commands not appearing**:
  - Global commands take up to 1 hour to propagate
  - Use \`DISCORD_GUILD_ID\` for instant guild-specific commands (dev only)
  - Type \`/\` in the channel to see available commands; if missing, check logs for errors

### "Unknown Interaction" or "Cannot send messages to this channel"

- Bot lacks **Send Messages** permission in that channel
- Channel might be restricted (roles, slow mode, etc.)
- Try a different text channel

### API errors or rate limiting

- CoinGecko has rate limits: ~10-30 calls/minute for free tier (no official published limit, but be reasonable)
- Our 5-minute check interval and caching help avoid rate limits
- If you get frequent 429s, increase \`CHECK_INTERVAL_MS\` (e.g., 600000 for 10 minutes)
- Consider hosting your own CoinGecko instance for unlimited calls

### Bot crashes on startup

- Check Node.js version: must be >= 18
- Verify \`.env\` exists and contains valid \`DISCORD_TOKEN\`
- Run \`node index.js\` manually to see error output
- Check file permissions on \`alerts.json\` (bot must be able to read/write)

### Prices not updating

- The check interval is 5 minutes by default - this is intentional to avoid rate limits
- Use \`/list\` to verify alerts exist and are properly stored
- Check logs: the bot prints "Checking X alerts..." every interval
- If CoinGecko is down, the bot will use cached prices (30-second cache)

## Security Notes

- Keep \`.env\` **private** - never commit it to version control
- \`.env\` is in \`.gitignore\` by default
- Do not share your Discord bot token - if leaked, regenerate it immediately
- The bot only reads \`alerts.json\` and writes when needed; ensure proper file permissions
- No external databases - all data is local JSON

## Customization

### Change check interval

Edit \`.env\`:
\`\`\`env
CHECK_INTERVAL_MS=600000  # 10 minutes (in milliseconds)
\`\`\`

Or edit \`index.js\` line ~105 (default fallback).

### Custom alert channel

Set \`ALERT_CHANNEL_ID\` in \`.env\` to force all alerts to one channel, regardless of where they were created.

### Add more cryptocurrencies

The \`priceChecker.js\` \`normalizeCryptoSymbol\` function maps symbols. Add your own mappings as needed. Most popular symbols already supported.

### Change alert message formatting

Edit the \`sendAlert\` function in \`index.js\`. You can customize embed fields, colors, footer, etc.

## Production Recommendations

1. **Use PM2 or systemd** for process management (auto-restart on crash, startup on boot)
2. **Monitor logs**: \`pm2 logs crypto-bot\` or \`journalctl -u crypto-bot -f\`
3. **Set up alerts** for bot downtime (PM2 email notifications, healthchecks, etc.)
4. **Back up \`alerts.json\`** periodically (simple file copy)
5. **Consider a proper database** if you need advanced features (user stats, alert history, etc.)

## Rate Limits & Best Practices

- CoinGecko free tier: No API key required, but fair use applies (~10-30 requests/minute)
- Our implementation:
  - Cache: 30 seconds (reduces duplicate requests)
  - Check interval: 5 minutes default
  - Batch fetching: Not implemented in current version (future improvement)
- If you have 100 alerts, that's ~1 API call per check (not 100), thanks to efficient fetching
- Using the \`/simple/price\` endpoint with multiple IDs is more efficient; we already do this

## Contributing

This is a straightforward MVP. Potential improvements:
- Database storage (SQLite, PostgreSQL) for alert history
- Multiple threshold support per alert (notify at multiple price points)
- Alert cooldown (prevent spam if price oscillates)
- Web dashboard for managing alerts
- Multi-channel support with different alert templates
- Email/SMS notifications in addition to Discord
- Price chart images in alerts
- Support for percentage-based alerts (e.g., "10% above current price")

## License

MIT - Feel free to use, modify, and distribute.

## Support

For issues, feature requests, or custom development:
- Open an issue in your repository
- Contact: your-email@example.com

---

**Built with ❤️ using Node.js, Discord.js v14, and CoinGecko API**
