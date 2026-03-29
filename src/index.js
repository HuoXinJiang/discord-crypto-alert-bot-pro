// Discord Crypto Alert Bot - Main Entry Point (Pro Version)
// Professional, modular, production-ready

require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  Collection,
  EmbedBuilder,
  ActivityType
} = require('discord.js');

const db = require('./database');
const cryptoApi = require('./crypto-api');

// ============================================
// CLIENT INITIALIZATION
// ============================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
  ],
  presence: {
    status: 'online',
    activities: [{ name: 'Crypto Prices ⚡', type: ActivityType.Watching }]
  }
});

client.commands = new Collection();

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
  checkInterval: parseInt(process.env.CHECK_INTERVAL_MS) || 5 * 60 * 1000, // 5 minutes
  alertChannelId: process.env.ALERT_CHANNEL_ID || null,
  maxAlertsPerUser: parseInt(process.env.MAX_ALERTS_PER_USER) || 10,
  enablePercentageAlerts: process.env.ENABLE_PERCENTAGE_ALERTS === 'true', // Pro feature
  logLevel: process.env.LOG_LEVEL || 'info' // debug, info, warn, error
};

// ============================================
// COMMAND REGISTRATION
// ============================================

async function registerCommands() {
  const commands = [
    {
      name: 'alert',
      description: 'Set a price alert for a cryptocurrency',
      options: [
        {
          name: 'crypto',
          description: 'Cryptocurrency symbol or ID (e.g., btc, eth, sol)',
          type: 3, // STRING
          required: true
        },
        {
          name: 'price',
          description: 'Target price in USD',
          type: 10, // NUMBER
          required: true
        },
        {
          name: 'condition',
          description: 'Alert when price goes above or below target',
          type: 3, // STRING
          required: true,
          choices: [
            { name: 'Above', value: 'above' },
            { name: 'Below', value: 'below' }
          ]
        }
      ]
    },
    {
      name: 'myalerts',
      description: 'List all your active alerts'
    },
    {
      name: 'price',
      description: 'Get current price of a cryptocurrency',
      options: [
        {
          name: 'crypto',
          description: 'Cryptocurrency symbol or ID',
          type: 3,
          required: true
        }
      ]
    },
    {
      name: 'deletealert',
      description: 'Delete a specific alert',
      options: [
        {
          name: 'id',
          description: 'Alert ID (from myalerts)',
          type: 4, // INTEGER
          required: true
        }
      ]
    }
  ];

  // Add percentage alert command if enabled (Pro feature)
  if (CONFIG.enablePercentageAlerts) {
    commands.push({
      name: 'alertpct',
      description: 'Set a percentage change alert (Pro feature)',
      options: [
        {
          name: 'crypto',
          description: 'Cryptocurrency symbol',
          type: 3,
          required: true
        },
        {
          name: 'percentage',
          description: 'Percentage change (e.g., 5 for 5%)',
          type: 10,
          required: true
        },
        {
          name: 'direction',
          description: 'Alert on increase or decrease',
          type: 3,
          required: true,
          choices: [
            { name: 'Increase', value: 'increase' },
            { name: 'Decrease', value: 'decrease' }
          ]
        }
      ]
    });
  }

  try {
    if (process.env.DISCORD_GUILD_ID) {
      // Guild-specific commands (instant update)
      await client.application.commands.set(commands, process.env.DISCORD_GUILD_ID);
      console.log(`✅ Registered ${commands.length} guild commands (instant)`);
    } else {
      // Global commands (up to 1 hour propagation)
      await client.application.commands.set(commands);
      console.log(`✅ Registered ${commands.length} global commands (may take up to 1 hour to appear)`);
    }
  } catch (error) {
    console.error('❌ Failed to register commands:', error);
  }
}

// ============================================
// ALERT CHECKING LOOP
// ============================================

async function checkAlerts() {
  try {
    const alerts = await db.getActiveAlerts();

    if (alerts.length === 0) {
      return;
    }

    console.log(`🔍 Checking ${alerts.length} active alerts...`);

    const checkPromises = alerts.map(async (alert) => {
      try {
        const priceData = await cryptoApi.getCryptoPrice(alert.cryptoId);
        const currentPrice = priceData.price;

        let triggered = false;

        if (alert.condition === 'above' && currentPrice >= alert.targetPrice) {
          triggered = true;
        } else if (alert.condition === 'below' && currentPrice <= alert.targetPrice) {
          triggered = true;
        }

        // Percentage alert logic (Pro feature)
        if (!triggered && CONFIG.enablePercentageAlerts && alert.percentageChange) {
          const change24h = await cryptoApi.get24hChange(alert.cryptoId);

          if (change24h !== null) {
            if (alert.percentageCondition === 'increase' && change24h >= alert.percentageChange) {
              triggered = true;
            } else if (alert.percentageCondition === 'decrease' && change24h <= -alert.percentageChange) {
              triggered = true;
            }
          }
        }

        if (triggered) {
          await sendAlertNotification(alert, currentPrice);
          await db.markAlertNotified(alert.id);
          console.log(`✅ Alert #${alert.id} triggered and notified`);
        }
      } catch (error) {
        console.error(`Error checking alert #${alert.id}:`, error.message);
      }
    });

    await Promise.allSettled(checkPromises);
  } catch (error) {
    console.error('Error in alert checker:', error);
  }
}

// ============================================
// NOTIFICATION
// ============================================

async function sendAlertNotification(alert, currentPrice) {
  try {
    const channelId = CONFIG.alertChannelId || alert.channelId;
    const channel = await client.channels.fetch(channelId);

    if (!channel) {
      console.error(`Channel ${channelId} not found for alert ${alert.id}`);
      return;
    }

    const conditionText = alert.condition === 'above' ? 'reached above' : 'dropped below';
    const emoji = alert.condition === 'above' ? '🚀' : '📉';
    const color = alert.condition === 'above' ? 0x00ff00 : 0xff0000;

    const embed = new EmbedBuilder()
      .setTitle(`${emoji} Price Alert Triggered!`)
      .setColor(color)
      .addFields(
        { name: 'Cryptocurrency', value: alert.cryptoId.toUpperCase(), inline: true },
        { name: 'Condition', value: `Price ${alert.condition} $${parseFloat(alert.targetPrice).toLocaleString()}`, inline: true },
        { name: 'Current Price', value: `$${currentPrice.toLocaleString()}`, inline: true },
        { name: 'Alert ID', value: alert.id.toString(), inline: true },
        {
          name: 'Note',
          value: 'This alert has been triggered and will be removed. Create a new one to continue monitoring.',
          inline: false
        }
      )
      .setTimestamp()
      .setFooter({ text: 'Crypto Alert Bot Pro v1.0' });

    // Try to mention the user
    try {
      const user = await client.users.fetch(alert.userId);
      await channel.send({
        content: `<@${alert.userId}>`,
        embeds: [embed]
      });
    } catch (mentionError) {
      await channel.send({ embeds: [embed] });
    }

  } catch (error) {
    console.error('Error sending notification:', error);
  }
}

// ============================================
// COMMAND HANDLERS
// ============================================

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName, options, user, channel } = interaction;

  try {
    switch (commandName) {
      case 'alert':
        await handleAlertCommand(interaction, options);
        break;
      case 'alertpct':
        await handleAlertPctCommand(interaction, options);
        break;
      case 'myalerts':
        await handleMyAlertsCommand(interaction);
        break;
      case 'price':
        await handlePriceCommand(interaction, options);
        break;
      case 'deletealert':
        await handleDeleteAlertCommand(interaction, options);
        break;
    }
  } catch (error) {
    console.error(`Error handling ${commandName}:`, error);
    await interaction.reply({
      content: '❌ An error occurred. Please try again.',
      ephemeral: true
    });
  }
});

async function handleAlertCommand(interaction, options) {
  const cryptoInput = options.getString('crypto');
  const targetPrice = options.getNumber('price');
  const condition = options.getString('condition');

  const cryptoId = cryptoApi.normalizeCryptoSymbol(cryptoInput);

  // Validate price
  if (targetPrice <= 0) {
    await interaction.reply({
      content: '❌ Target price must be a positive number.',
      ephemeral: true
    });
    return;
  }

  // Check user's alert count
  const userAlertCount = await db.getUserAlertCount(interaction.user.id);
  if (userAlertCount >= CONFIG.maxAlertsPerUser) {
    await interaction.reply({
      content: `❌ You have reached the maximum number of alerts (${CONFIG.maxAlertsPerUser}). Please delete some alerts before creating new ones.`,
      ephemeral: true
    });
    return;
  }

  await interaction.deferReply();

  try {
    // Validate crypto exists
    const priceData = await cryptoApi.getCryptoPrice(cryptoId);
    const currentPrice = priceData.price;

    // Add alert to database
    const alertId = await db.addAlert({
      userId: user.id,
      channelId: channel.id,
      cryptoId: cryptoId,
      targetPrice: targetPrice,
      condition: condition
    });

    // Create confirmation embed
    const embed = new EmbedBuilder()
      .setColor(condition === 'above' ? 0x00ff00 : 0xff0000)
      .setTitle('✅ Alert Set Successfully')
      .addFields(
        { name: 'Cryptocurrency', value: cryptoId.toUpperCase(), inline: true },
        { name: 'Condition', value: `Price ${condition} $${targetPrice.toLocaleString()}`, inline: true },
        { name: 'Current Price', value: `$${currentPrice.toLocaleString()}`, inline: true },
        { name: 'Alert ID', value: alertId.toString(), inline: true },
        {
          name: 'Check Interval',
          value: `Every ${CONFIG.checkInterval / 60000} minutes`,
          inline: false
        },
        {
          name: 'Note',
          value: 'You will be notified in this channel when the condition is met.',
          inline: false
        }
      )
      .setTimestamp()
      .setFooter({ text: 'Crypto Alert Bot Pro' });

    await interaction.editReply({ embeds: [embed] });

    console.log(`✅ Alert #${alertId} created by ${user.tag} for ${cryptoId} ${condition} $${targetPrice}`);
  } catch (error) {
    await interaction.editReply({
      content: `❌ Could not create alert. Make sure the crypto symbol is correct (e.g., BTC, ETH). Error: ${error.message}`
    });
  }
}

async function handleAlertPctCommand(interaction, options) {
  if (!CONFIG.enablePercentageAlerts) {
    await interaction.reply({
      content: '❌ Percentage alerts are a Pro feature. Contact the bot owner to enable.',
      ephemeral: true
    });
    return;
  }

  const cryptoInput = options.getString('crypto');
  const percentage = options.getNumber('percentage');
  const direction = options.getString('direction'); // increase or decrease

  const cryptoId = cryptoApi.normalizeCryptoSymbol(cryptoInput);

  await interaction.deferReply();

  try {
    const priceData = await cryptoApi.getCryptoPrice(cryptoId);

    // This would require database schema change - simplified for demo
    await interaction.editReply({
      content: `✅ Percentage alert setup for ${cryptoId.toUpperCase()} ${direction} ${percentage}% is not yet implemented in this version. Please use the basic /alert command.`
    });
  } catch (error) {
    await interaction.editReply({
      content: `❌ Error: ${error.message}`
    });
  }
}

async function handleMyAlertsCommand(interaction) {
  await interaction.deferReply();

  const userAlerts = await db.getUserAlerts(interaction.user.id);

  if (userAlerts.length === 0) {
    await interaction.editReply({
      content: "📭 You don't have any active alerts. Use `/alert` to create one!"
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x0099ff)
    .setTitle('📋 Your Active Alerts')
    .setFooter({ text: `Total: ${userAlerts.length} alert(s) | Max: ${CONFIG.maxAlertsPerUser}` });

  userAlerts.forEach(alert => {
    embed.addFields({
      name: `Alert #${alert.id} - ${alert.cryptoId.toUpperCase()}`,
      value: `Condition: ${alert.condition} $${parseFloat(alert.targetPrice).toLocaleString()}\nCreated: ${new Date(alert.createdAt).toLocaleDateString()}`,
      inline: false
    });
  });

  await interaction.editReply({ embeds: [embed] });
}

async function handlePriceCommand(interaction, options) {
  const cryptoInput = options.getString('crypto');
  const cryptoId = cryptoApi.normalizeCryptoSymbol(cryptoInput);

  await interaction.deferReply();

  try {
    const [priceData, change24h] = await Promise.all([
      cryptoApi.getCryptoPrice(cryptoId),
      cryptoApi.get24hChange(cryptoId)
    ]);

    const price = priceData.price;
    const changeText = change24h !== null
      ? `${change24h >= 0 ? '🟢' : '🔴'} ${Math.abs(change24h).toFixed(2)}% (24h)`
      : 'N/A';

    const embed = new EmbedBuilder()
      .setColor(change24h >= 0 ? 0x00ff00 : 0xff0000)
      .setTitle(`💰 ${cryptoId.toUpperCase()} Price`)
      .addFields(
        { name: 'Current Price', value: `$${price.toLocaleString()}`, inline: false },
        { name: '24h Change', value: changeText, inline: false },
        {
          name: 'Quick Actions',
          value: `Set alert: \`/alert ${cryptoId} <price> <above|below>\``,
          inline: false
        }
      )
      .setTimestamp()
      .setFooter({ text: 'Crypto Alert Bot Pro' });

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    await interaction.editReply({
      content: `❌ Could not fetch price. Check the crypto symbol (e.g., BTC, ETH).`
    });
  }
}

async function handleDeleteAlertCommand(interaction, options) {
  const alertId = options.getInteger('id');

  await interaction.deferReply();

  const rowsAffected = await db.deleteAlert(alertId, interaction.user.id);

  if (rowsAffected === 0) {
    await interaction.editReply({
      content: '❌ Alert not found or you don\'t have permission to delete it.',
      ephemeral: true
    });
  } else {
    await interaction.editReply({
      content: `✅ Alert #${alertId} has been deleted.`
    });
    console.log(`🗑️ Alert #${alertId} deleted by ${interaction.user.tag}`);
  }
}

// ============================================
// BOT LIFECYCLE
// ============================================

client.once('ready', async () => {
  console.log(`✅ Bot logged in as ${client.user.tag} (${client.user.id})`);
  console.log(`🤖 Serving ${client.guilds.cache.size} servers`);

  // Register commands
  await registerCommands();

  // Start price checking loop
  setInterval(checkAlerts, CONFIG.checkInterval);

  // Initial check after 5 seconds
  setTimeout(checkAlerts, 5000);

  console.log(`⏰ Alert checker running every ${CONFIG.checkInterval / 60000} minutes`);
});

client.on('error', (error) => {
  console.error('❌ Discord client error:', error);
});

client.on('warn', (info) => {
  console.warn('⚠️ Discord client warning:', info);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down...');
  client.destroy();
  process.exit(0);
});

// ============================================
// START
// ============================================

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error('❌ DISCORD_TOKEN is not set in .env file');
  console.error('Please copy .env.example to .env and fill in your Discord bot token');
  process.exit(1);
}

console.log('🚀 Starting Discord Crypto Alert Bot Pro v1.0...');
client.login(token).catch(err => {
  console.error('❌ Failed to log in:', err);
  process.exit(1);
});
