# QUICK START GUIDE - Crypto Price Alert Bot

## 🚀 5-Minute Setup

### Step 1: Get Your Discord Bot Token (1 minute)

1. Go to https://discord.com/developers/applications
2. Click **New Application** → Give it a name → **Create**
3. Go to **Bot** tab → **Add Bot** → **Yes, do it!**
4. Click **Reset Token** → Copy it (you'll paste it in Step 3)
5. Enable **Privileged Gateway Intents**:
   - ✅ Presence Intent
   - ✅ Server Members Intent
   - ❌ Message Content Intent (not needed)

### Step 2: Download & Install (1 minute)

```bash
# Upload the bot files to your server or local machine
# Then run:
npm install
```

### Step 3: Configure the Bot (1 minute)

```bash
# Copy the example config
cp .env.example .env

# Edit .env and fill in:
DISCORD_TOKEN=paste_your_token_here
DISCORD_CLIENT_ID=your_application_id (from General Info tab)
# Optional: DISCORD_GUILD_ID=your_server_id (right-click server → Copy ID with Dev Mode on)
```

### Step 4: Invite Bot to Your Server (1 minute)

1. In Developer Portal → **OAuth2** → **URL Generator**
2. Select scopes:
   - ✅ bot
   - ✅ applications.commands
3. Select bot permissions:
   - ✅ Send Messages
   - ✅ Embed Links
4. Copy the generated URL, open in browser, select your server, authorize

### Step 5: Start the Bot (30 seconds)

```bash
npm start
```

You should see: `✅ Bot logged in as YourBotName#1234`

## 🎯 Using the Bot

Once the bot is online in your server, type these commands:

```bash
# Watch Bitcoin above $70,000
/watch btc 70000 above

# Watch Ethereum below $3,000
/watch eth 3000 below

# See all your alerts
/list

# Remove alert #1
/remove 1
```

## 🔧 Common Customizations

**Change check interval** (default: 5 minutes):

Edit `.env`:
```env
CHECK_INTERVAL_MS=600000  # 10 minutes
```

**Force all alerts to one channel**:

Set in `.env`:
```env
ALERT_CHANNEL_ID=your_channel_id_here
```

Get channel ID: Enable Developer Mode → Right-click channel → Copy ID

## 🐛 Troubleshooting

**Bot doesn't respond to / commands?**
- Global commands take up to 1 hour to appear
- For instant commands, set `DISCORD_GUILD_ID` in .env (your server ID)
- Restart bot after changing .env

**"Unknown Interaction" error?**
- Bot needs **Send Messages** and **Embed Links** permissions
- Check channel permissions

**Bot crashes on start?**
- Make sure `DISCORD_TOKEN` is correct
- Check Node.js version: should be 18+
- Run `node index.js` to see the full error

**API errors / rate limits?**
- Increase `CHECK_INTERVAL_MS` to 600000 (10 minutes) or more
- The bot uses caching to reduce API calls

## 📞 Need Help?

Check the full **README.md** for detailed documentation, deployment options (PM2, Docker, systemd), and advanced configuration.

---

**🎉 That's it! Your crypto alert bot is now running and monitoring prices 24/7.**
