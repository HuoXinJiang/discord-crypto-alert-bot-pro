# Changelog - Discord Crypto Alert Bot Pro

All notable changes to this project will be documented in this file.

---

## [1.0.0] - 2026-03-29

### Added
- Initial Pro release
- Complete Discord bot with slash commands
- SQLite database for persistent alert storage
- CoinGecko API integration with caching (30s TTL)
- Modular architecture (database.js, crypto-api.js, index.js)
- Docker deployment with docker-compose
- PM2 deployment scripts
- Professional documentation:
  - QUICKSTART.md
  - DEPLOYMENT.md
  - CONFIGURATION.md
  - TROUBLESHOOTING.md
  - SUPPORT.md
- Email support (30 days)
- Backup/restore scripts
- Health monitoring (basic)
- Configuration via .env
- Alert cleanup automation
- Graceful shutdown handlers

### Changed
- N/A (initial release)

### Deprecated
- N/A

### Removed
- N/A

### Fixed
- N/A (initial release)

### Security
- Token environment variable (no hardcoding)
- SQL injection prevention (prepared statements)
- Rate limit handling

---

## [Planned] - v1.1 (ETA: 2026-04-15)

### Added
- Web dashboard for alert management (React frontend)
- Multi-server support (one bot, multiple guilds)
- Advanced analytics dashboard
- SMS notifications via Twilio
- Email alerts integration
- User authentication system
- API for external management

### Changed
- Improve alert checking performance
- Better error messages for users

---

## [Planned] - v1.2 (ETA: 2026-05-01)

### Added
- Percentage-based alerts (fully implemented)
- Volume spike alerts
- Custom alert templates
- Team collaboration features
- Webhook notifications (to external services)
- Export alert history (CSV/JSON)

### Changed
- Support Discord.js v15 when released

---

## [Planned] - v2.0 (ETA: 2026-06-01)

### Added
- Multi-crypto support with custom watchlists
- Advanced charting in notifications
- Community features (shared alerts)
- White-label branding options
- Enterprise features (SLA, audit logs)
- Plugin system for custom alert types

---

**Legend**:
- 🔴 Major changes
- 🟡 Minor changes
- 🟢 Patch fixes

---

*For support, see SUPPORT.md or email algea@163.com*
