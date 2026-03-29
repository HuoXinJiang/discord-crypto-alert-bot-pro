// database.js - Handles all database operations for Discord Crypto Alert Bot

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file will be created in current directory
const dbPath = process.env.DB_PATH || path.join(__dirname, 'alerts.db');
const db = new sqlite3.Database(dbPath);

// Initialize database table
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL,
    channelId TEXT NOT NULL,
    cryptoId TEXT NOT NULL,
    targetPrice REAL NOT NULL,
    condition TEXT NOT NULL,  -- 'above' or 'below'
    percentageChange REAL,    -- Optional: percentage change target
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    notified BOOLEAN DEFAULT 0
  )`);

  // Create index for faster lookups
  db.run(`CREATE INDEX IF NOT EXISTS idx_user_crypto ON alerts(userId, cryptoId)`);
});

/**
 * Add a new alert to the database
 * @param {Object} alert - Alert data
 * @returns {Promise<number>} - Inserted alert ID
 */
function addAlert(alert) {
  return new Promise((resolve, reject) => {
    const {
      userId,
      channelId,
      cryptoId,
      targetPrice,
      condition,
      percentageChange = null
    } = alert;

    const sql = `INSERT INTO alerts (userId, channelId, cryptoId, targetPrice, condition, percentageChange)
                 VALUES (?, ?, ?, ?, ?, ?)`;

    db.run(sql, [userId, channelId, cryptoId, targetPrice, condition, percentageChange],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

/**
 * Get all active alerts (not yet notified)
 */
function getActiveAlerts() {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM alerts WHERE notified = 0`;
    db.all(sql, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

/**
 * Get alerts for a specific user
 */
function getUserAlerts(userId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM alerts WHERE userId = ? AND notified = 0`;
    db.all(sql, [userId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

/**
 * Mark an alert as notified
 */
function markAlertNotified(alertId) {
  return new Promise((resolve, reject) => {
    const sql = `UPDATE alerts SET notified = 1 WHERE id = ?`;
    db.run(sql, [alertId], function(err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
}

/**
 * Delete a specific alert
 */
function deleteAlert(alertId, userId) {
  return new Promise((resolve, reject) => {
    const sql = `DELETE FROM alerts WHERE id = ? AND userId = ?`;
    db.run(sql, [alertId, userId], function(err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
}

/**
 * Get alert count for a user
 */
function getUserAlertCount(userId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT COUNT(*) as count FROM alerts WHERE userId = ? AND notified = 0`;
    db.get(sql, [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row.count);
    });
  });
}

/**
 * Cleanup old notified alerts (older than X days)
 */
function cleanupOldAlerts(daysOld = 30) {
  return new Promise((resolve, reject) => {
    const sql = `DELETE FROM alerts WHERE createdAt < datetime('now', ?) AND notified = 1`;
    db.run(sql, [`-${daysOld} days`], function(err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
}

module.exports = {
  addAlert,
  getActiveAlerts,
  getUserAlerts,
  markAlertNotified,
  deleteAlert,
  getUserAlertCount,
  cleanupOldAlerts
};
