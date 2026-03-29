# Quick Start Guide - Discord Crypto Alert Bot Pro

Welcome! This guide will get your bot running in **5-10 minutes**.

---

## 📋 Prerequisites

- [Node.js](https://nodejs.org) v16+ (or Docker)
- A Discord account
- Basic command line knowledge

---

## 🚀 Step 1: Create Your Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application**
   - Name: `Crypto Alert Bot`
   - Accept terms, create
3. Go to **Bot** tab → **Add Bot** → **Yes, do it!**
4. Under **Privileged Gateway Intents**, enable:
   - ✅ **Presence Intent** (optional)
   - ✅ **Message Content Intent** (required)
   - ✅ **Server Members Intent** (optional)
5. Click **Reset Token**
   - Copy the token (we'll use it in Step 2)
   - Keep this secret! Never share or commit to git

---

## 📦 Step 2: Get the Bot Code

You have the Pro package. Extract it to a folder:

```
DiscordCryptoAlertBot_Pro_v1.0.0/
├── src/
├── docs/
├── docker/
├── templates/
└── ...
```

---

## 🔧 Step 3: Configure Environment

### Option A: Docker (Easiest)

Create a `.env` file in the package root:

```bash
DISCORD_TOKEN=your_token_here
DISCORD_CLIENT_ID=your_application_id_here
```

**How to get Client ID?**  
Developer Portal → General Information → Application ID

### Option B: Local/VM

```bash
cd DiscordCryptoAlertBot_Pro_v1.0.0
cp templates/.env.example .env
```

Edit `.env` and fill in:

```env
DISCORD_TOKEN=paste_your_token_here
DISCORD_CLIENT_ID=your_application_id
# Optional: DISCORD_GUILD_ID=your_server_id (for instant command updates)
# Optional: ALERT_CHANNEL_ID=channel_to_send_alerts
```

---

## 🎯 Step 4: Invite Bot to Your Server

1. Go to Developer Portal → **OAuth2 → URL Generator**
2. Select scopes:
   - ✅ **bot**
3. Select bot permissions:
   - ✅ Send Messages
   - ✅ Read Message History
   - ✅ Mention Everyone
   - ✅ Embed Links
   - ✅ Attach Files
4. Copy the generated URL
5. Open in browser → select your server → Authorize

---

## ▶️ Step 5: Start the Bot

### If using Docker:

```bash
docker-compose up -d
docker-compose logs -f  # Watch logs
```

You should see:
```
✅ Bot logged in as CryptoAlertBot#1234
✅ Registered X guild commands (instant)
⏰ Alert checker running every 5 minutes
```

### If using local:

```bash
npm install
npm start
```

---

## ✅ Step 6: Test It

1. Go to your Discord server
2. Type `/` - you should see commands like:
   - `/alert`
   - `/price`
   - `/myalerts`
3. Try `/price btc` - should return current Bitcoin price
4. Try `/alert btc 70000 above` - should confirm alert created

---

## ⚙️ Configuration Options

Change these in `.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `CHECK_INTERVAL_MS` | `300000` (5 min) | How often to check alerts |
| `MAX_ALERTS_PER_USER` | `10` | Max alerts per user |
| `ALERT_CHANNEL_ID` | (none) | Channel to send all alerts |
| `ENABLE_PERCENTAGE_ALERTS` | `true` | Enable % change alerts (Pro) |
| `LOG_LEVEL` | `info` | Logging verbosity |

---

## 🐛 Troubleshooting

### Bot doesn't respond to slash commands
- **Issue**: Commands not showing up
- **Fix**:
  - Wait up to 1 hour for global commands
  - Or set `DISCORD_GUILD_ID` in .env for instant guild commands
  - Re-invite bot to server with updated permissions

### "Interaction Failed" error
- Check bot is online
- Ensure bot has permission to send messages in that channel
- Check console logs for errors

### Bot crashes on startup
- Verify `DISCORD_TOKEN` is correct
- Check Node.js version: `node --version` (need ≥16)
- Ensure dependencies installed: `npm install`

### Alerts not triggering
- Check `CHECK_INTERVAL_MS` is reasonable (not too long)
- Verify CoinGecko API is reachable (test with `/price btc`)
- Look at logs: `docker-compose logs` or console output

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for more issues.

---

## 📚 Next Steps

1. **Customize bot** - Change activity status, embed colors
2. **Deploy to VPS** - Follow [DEPLOYMENT.md](DEPLOYMENT.md)
3. **Enable 30-day support** - Email `algea@163.com` with your purchase
4. **Read full docs** - [CONFIGURATION.md](CONFIGURATION.md) for advanced options

---

## 🆘 Need Help?

- **Pro Support**: `algea@163.com` (include "Pro Bot Support" in subject)
- Response time: <24 hours (guaranteed <48h)

---

**Enjoy your professional Discord crypto alert bot!** 🎉
