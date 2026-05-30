const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const config = require('../config');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember, client) {
    const logCh = newMember.guild.channels.cache.get(config.LOG_ROLES);
    if (!logCh) return;

    const addedRoles   = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
    const removedRoles = oldMember.roles.cache.filter(r => !newMember.roles.cache.has(r.id));

    if (addedRoles.size === 0 && removedRoles.size === 0) return;

    const embed = new EmbedBuilder()
      .setColor(addedRoles.size > 0 ? '#00ff88' : '#ff4444')
      .setTitle(addedRoles.size > 0 ? '➕ Rol Añadido' : '➖ Rol Removido')
      .addFields(
        { name: 'Usuario', value: `<@${newMember.id}> \`${newMember.user.tag}\``, inline: false },
        addedRoles.size > 0
          ? { name: 'Roles Añadidos', value: addedRoles.map(r => `<@&${r.id}>`).join(', '), inline: false }
          : { name: 'Roles Removidos', value: removedRoles.map(r => `<@&${r.id}>`).join(', '), inline: false },
      )
      .setTimestamp();

    logCh.send({ embeds: [embed] });
  }
};
