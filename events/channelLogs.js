const { EmbedBuilder } = require('discord.js');
const config = require('../config');

async function logChannel(guild, title, color, fields) {
  const logCh = guild.channels.cache.get(config.LOG_CHANNELS);
  if (!logCh) return;
  const embed = new EmbedBuilder().setColor(color).setTitle(title).addFields(fields).setTimestamp();
  logCh.send({ embeds: [embed] });
}

module.exports = [
  {
    name: 'channelCreate',
    async execute(channel, client) {
      logChannel(channel.guild, '📁 Canal Creado', '#00ff88', [
        { name: 'Canal', value: `<#${channel.id}> \`${channel.name}\``, inline: true },
        { name: 'Tipo',  value: String(channel.type), inline: true },
      ]);
    }
  },
  {
    name: 'channelDelete',
    async execute(channel, client) {
      if (!channel.guild) return;
      logChannel(channel.guild, '🗑️ Canal Eliminado', '#ff4444', [
        { name: 'Canal', value: `\`${channel.name}\``, inline: true },
        { name: 'Tipo',  value: String(channel.type), inline: true },
      ]);
    }
  }
];
