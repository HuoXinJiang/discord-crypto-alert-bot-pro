# Troubleshooting - Discord Crypto Alert Bot Pro

Common issues and solutions.

---

## 🚨 Bot Won't Start

### "DISCORD_TOKEN is not set"
**Symptom**: Console shows error about missing token  
**Cause**: `.env` file missing or incomplete  
**Fix**:
```bash
cp templates/.env.example .env
nano .env  # Add your DISCORD_TOKEN
```

### "Cannot find module 'discord.js'"
**Cause**: Dependencies not installed  
**Fix**:
```bash
npm install
```

### Port already in use
**Symptom**: `EADDRINUSE` error  
**Fix**: Change port or stop other service:
```bash
# Find process using port 3000 (or whatever port)
lsof -i :3000
# Kill it or change your app port
```

---

## 🤖 Slash Commands Not Appearing

### Commands don't show up in Discord

**Issue**: Type `/` but bot commands missing

**Reasons & Solutions**:

1. **Global commands take up to 1 hour**
   - Set `DISCORD_GUILD_ID` in .env for instant guild-specific commands
   - Re-deploy bot after adding the variable

2. **Bot lacks permissions**
   - Bot needs "Use Slash Commands" permission in server
   - Check Server Settings → Roles → Bot Role

3. **Wrong application ID**
   - Ensure `DISCORD_CLIENT_ID` matches your bot application
   - Verify in Developer Portal

4. **Bot not in server**
   - Make sure you invited the **BOT**, not the application
   - Re-invite with proper permissions

---

## 💬 "Interaction Failed" Error

### User clicks command but gets error

**Causes**:

1. **Bot offline**
   - Check bot is running: `pm2 status` or `docker ps`
   - Restart if needed

2. **Missing permissions**
   - Bot needs: Send Messages, Embed Links, Read Message History
   - Check channel overrides (permissions may be denied)

3. **Bot doesn't have access to channel**
   - Ensure bot role can see the channel
   - Check channel permissions for bot role

---

## 📈 Alerts Not Triggering

### Price reached but no notification

**Checklist**:

1. ✅ Bot is online and running
2. ✅ Alert was created successfully (check logs for `Alert #X created`)
3. ✅ Check interval is reasonable (default 5 min):
   ```env
   CHECK_INTERVAL_MS=300000  # 5 minutes
   ```
4. ✅ API is working: Try `/price btc` command manually
5. ✅ Alert condition matches (above vs below)
6. ✅ Channel permissions allow bot to send messages
7. ✅ Database is writable:
   ```bash
   ls -la alerts.db
   ```

**Debug**:
```bash
# Check alerts in database
sqlite3 alerts.db "SELECT * FROM alerts WHERE notified = 0"

# Check bot logs
pm2 logs crypto-bot
# or
docker-compose logs -f
```

---

## 🔌 API Issues

### "429 Too Many Requests" from CoinGecko

**Cause**: Exceeded free tier rate limits (10-30 calls/minute)

**Solutions**:

1. **Increase cache TTL** (default 30s):
   ```env
   CACHE_TTL=60000  # 60 seconds
   ```

2. **Increase check interval**:
   ```env
   CHECK_INTERVAL_MS=600000  # 10 minutes
   ```

3. **Implement rate limiting** (advanced) - see CONFIGURATION.md

4. **Consider API key** (CoinGecko paid plan) if you have many users

---

## 💾 Database Problems

### "SQLITE_BUSY" or lock errors

**Cause**: Multiple processes accessing DB simultaneously

**Fix**: Ensure single instance:
```bash
# Check running processes
ps aux | grep "index.js"

# Stop duplicates
pm2 delete crypto-bot  # if running multiple
```

### Database corruption

**Fix**: Backup and recreate:
```bash
cp alerts.db alerts.db.backup
rm alerts.db
# Restart bot - it will create fresh DB
```

---

## 📦 Docker Issues

### Container exits immediately

**Check**:
```bash
docker ps -a  # See stopped container
docker logs discord-crypto-alert-bot-pro  # View logs
```

Common reasons:
- Missing `.env` file
- Invalid `DISCORD_TOKEN`
- Database write permission issue

### Can't access data from host

Docker volume mounted at `./data`. Ensure:
```bash
ls -la data/  # Should see alerts.db
chmod 755 data/
```

---

## 🚨 Performance Issues

### High memory usage (>200MB)

**Cause**: Discord.js message cache grows

**Fix**: Add to `index.js`:
```javascript
const client = new Client({
  intents: [...],
  messageCacheMaxSize: 100  // Default is much higher
});
```

### High CPU usage

**Cause**: Check interval too short + many alerts

**Fix**:
- Increase `CHECK_INTERVAL_MS` to 10+ minutes
- Add database indexing (already in our schema)
- Consider Redis for larger scale (>10k alerts)

---

## 🔐 Security Issues

### Token leaked

**IMMEDIATE ACTION**:
1. Go to Discord Developer Portal
2. Reset token immediately
3. Update `.env` with new token
4. Revoke old token everywhere it was used

### Bot compromised

**Steps**:
1. Remove bot from all servers
2. Delete application completely
3. Create fresh application and bot
4. Use new token

---

## 📊 Monitoring & Logs

### Where are logs?

**Docker**:
```bash
docker-compose logs -f  # Follow
docker-compose logs --tail 100  # Last 100 lines
```

**PM2**:
```bash
pm2 logs crypto-bot
pm2 logs crypto-bot --lines 100
```

### Log levels

Control with `LOG_LEVEL`:
```env
LOG_LEVEL=debug  # Most verbose
LOG_LEVEL=info   # Normal (default)
LOG_LEVEL=warn   # Warnings only
LOG_LEVEL=error  # Errors only
```

---

## 🔄 Recovery Procedures

### Bot is down

1. Check status:
   ```bash
   # Docker
   docker ps | grep discord
   # PM2
   pm2 status
   ```

2. Restart:
   ```bash
   # Docker
   docker-compose restart
   # PM2
   pm2 restart crypto-bot
   ```

3. Check logs for error:
   ```bash
   docker-compose logs --tail 50
   ```

### Database lost

1. Restore from backup if available:
   ```bash
   cp backups/alerts.db ./
   ```

2. If no backup, bot starts fresh (alerts lost)

---

## 🆘 Still Stuck?

1. **Check this document** - Search for your error message
2. **Check QUICKSTART.md** - Verify setup steps
3. **Check CONFIGURATION.md** - Verify environment vars
4. **Contact support**: `algea@163.com`
   - Include: bot version, logs (last 50 lines), error message
   - Describe: what happened, what you expected
   - Steps to reproduce

---

**Most issues are configuration-related. Double-check your .env file!**
