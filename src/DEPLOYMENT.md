# Deployment Guide

## Quick Deployment Options

### Option 1: Local Machine (for testing)

```bash
npm install
cp .env.example .env
# Edit .env with your DISCORD_TOKEN and DISCORD_CLIENT_ID
npm start
```

Keep terminal open. For persistent background process, use `screen` or `tmux`.

---

### Option 2: VPS with PM2 (Production Recommended)

```bash
# On your VPS (Ubuntu/Debian example)
ssh user@your-vps-ip

# Install Node.js if needed
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Deploy code
git clone <your-repo-or-upload-zip>
cd crypto-price-alert-bot
npm ci --only=production

# Configure
cp .env.example .env
nano .env  # Add your Discord bot token

# Install PM2
npm install -g pm2

# Start bot
pm2 start index.js --name crypto-bot
pm2 save
pm2 startup  # Auto-start on boot

# View logs
pm2 logs crypto-bot

# Manage
pm2 restart crypto-bot
pm2 stop crypto-bot
pm2 delete crypto-bot
```

---

### Option 3: VPS with systemd

Create `/etc/systemd/system/crypto-bot.service`:

```ini
[Unit]
Description=Crypto Price Alert Bot
After=network.target

[Service]
Type=simple
User=youruser
WorkingDirectory=/opt/crypto-price-alert-bot
ExecStart=/usr/bin/node index.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable crypto-bot
sudo systemctl start crypto-bot
sudo systemctl status crypto-bot  # Check status
sudo journalctl -u crypto-bot -f  # View logs
```

---

### Option 4: Docker

Create `Dockerfile` (already included in package if using Docker option):

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
CMD ["node", "index.js"]
```

Build and run:

```bash
docker build -t crypto-bot .
docker run -d --name crypto-bot --restart unless-stopped --env-file .env crypto-bot
```

---

## Post-Deployment Checklist

- [ ] Bot is online in Discord (green dot)
- [ ] Slash commands appear in server (type `/` to check)
- [ ] Test creating an alert: `/watch btc 70000 above`
- [ ] Verify alerts channel or use same channel
- [ ] Check logs for errors (`pm2 logs` or `journalctl`)
- [ ] Set up monitoring (optional: health check endpoint, uptime monitor)

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Bot doesn't respond to `/` commands | Global commands take 1 hour. Set `DISCORD_GUILD_ID` for instant guild commands |
| "Unknown Interaction" error | Bot needs **Send Messages** and **Embed Links** permissions |
| Bot crashes on startup | Check `.env` exists, `DISCORD_TOKEN` valid, Node.js >= 18 |
| API rate limits | Increase `CHECK_INTERVAL_MS` to 600000 (10 min) or higher |
| No alerts sent | Confirm bot has permission to send messages in alert channel |

---

## Security Best Practices

- Keep `.env` file out of version control (already in `.gitignore`)
- Use strong Discord bot token (regenerate if leaked)
- Set proper file permissions: `chmod 600 .env`
- Run bot as non-root user
- Keep Node.js updated
- Monitor logs for unusual activity

---

## Maintenance

- **Update dependencies**: `npm update` (test before production)
- **Check logs**: Daily via `pm2 logs` or `journalctl`
- **Backup alerts.json**: Optional, but backup if using for long-term
- **Monitor uptime**: Consider setting up a monitoring service (UptimeRobot, etc.)

---

## Support

For issues not covered here, see full README.md or contact support.
