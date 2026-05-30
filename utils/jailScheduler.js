const { getAllJailed, deleteJail } = require('./db');
const { JAIL_ROLE, JAIL_CHANNEL, LOG_GENERAL } = require('../config');

function parseDuration(str) {
  // e.g. "2h", "30m", "1h30m", "40m"
  let ms = 0;
  const hours = str.match(/(\d+)h/i);
  const mins  = str.match(/(\d+)m/i);
  if (hours) ms += parseInt(hours[1]) * 3600000;
  if (mins)  ms += parseInt(mins[1])  * 60000;
  return ms;
}

function formatDuration(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  let out = '';
  if (h > 0) out += `${h}h `;
  if (m > 0) out += `${m}m`;
  return out.trim() || '0m';
}

async function releaseUser(client, userId, jailData) {
  try {
    const guild = client.guilds.cache.first();
    if (!guild) return;

    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) { deleteJail(userId); return; }

    // Remove jail role
    await member.roles.remove(JAIL_ROLE).catch(() => {});

    // Restore old roles
    if (jailData.oldRoles && jailData.oldRoles.length > 0) {
      for (const roleId of jailData.oldRoles) {
        const role = guild.roles.cache.get(roleId);
        if (role) await member.roles.add(role).catch(() => {});
      }
    }

    deleteJail(userId);

    // Send release message in jail channel
    const jailCh = guild.channels.cache.get(JAIL_CHANNEL);
    if (jailCh) {
      const { EmbedBuilder } = require('discord.js');
      const embed = new EmbedBuilder()
        .setColor('#00ff88')
        .setTitle('🔓 Liberación de Prisión')
        .setDescription(`<@${userId}> ha sido liberado automáticamente.`)
        .addFields(
          { name: '👮 Enviado por', value: `<@${jailData.by}>`, inline: true },
          { name: '⏱️ Duración', value: formatDuration(jailData.duration), inline: true },
          { name: '📋 Motivo original', value: jailData.reason || 'Sin motivo', inline: false },
        )
        .setTimestamp()
        .setFooter({ text: 'Vertex Studio · Sistema de Cárcel' });
      await jailCh.send({ content: `<@${userId}>`, embeds: [embed] });
    }

    // Log
    const logCh = guild.channels.cache.get(LOG_GENERAL);
    if (logCh) {
      await logCh.send(`✅ **[CÁRCEL]** <@${userId}> fue liberado automáticamente. Duración: ${formatDuration(jailData.duration)} | Motivo: ${jailData.reason}`);
    }
  } catch (e) {
    console.error('Error releasing jail:', e);
  }
}

function startJailScheduler(client) {
  setInterval(async () => {
    const jailed = getAllJailed();
    const now = Date.now();
    for (const [userId, data] of Object.entries(jailed)) {
      if (data.releaseAt && now >= data.releaseAt) {
        await releaseUser(client, userId, data);
      }
    }
  }, 15000); // check every 15 seconds
}

module.exports = { startJailScheduler, parseDuration, formatDuration };
