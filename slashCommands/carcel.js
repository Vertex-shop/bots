const { SlashCommandBuilder, EmbedBuilder, InteractionResponseFlags } = require('discord.js');
const config = require('../config');
const { saveJail, getJail, deleteJail } = require('../utils/db');
const { parseDuration, formatDuration } = require('../utils/jailScheduler');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('carcel')
    .setDescription('Gestiona la cárcel de usuarios')
    .addSubcommand(sub => sub
      .setName('enviar')
      .setDescription('Envía a un usuario a la cárcel')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario a encarcelar').setRequired(true))
      .addStringOption(o => o.setName('duracion').setDescription('Duración: 2h, 30m, 1h30m').setRequired(true))
      .addStringOption(o => o.setName('motivo').setDescription('Motivo').setRequired(false))
    )
    .addSubcommand(sub => sub
      .setName('remover')
      .setDescription('Libera manualmente a un usuario de la cárcel')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario a liberar').setRequired(true))
      .addStringOption(o => o.setName('motivo').setDescription('Motivo de liberación').setRequired(false))
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageRoles')) {
      return interaction.reply({ content: '❌ No tienes permisos para usar este comando.', flags: InteractionResponseFlags.Ephemeral });
    }

    const sub    = interaction.options.getSubcommand();
    const target = interaction.options.getMember('usuario');
    if (!target) return interaction.reply({ content: '❌ No se encontró el usuario.', flags: InteractionResponseFlags.Ephemeral });

    // ── ENVIAR ──
    if (sub === 'enviar') {
      const durStr = interaction.options.getString('duracion');
      const motivo = interaction.options.getString('motivo') || 'Sin motivo especificado';
      const durMs  = parseDuration(durStr);

      if (!durMs) return interaction.reply({ content: '❌ Duración inválida. Ej: `2h`, `30m`, `1h30m`', flags: InteractionResponseFlags.Ephemeral });
      if (getJail(target.id)) return interaction.reply({ content: '⚠️ Ese usuario ya está en la cárcel.', flags: InteractionResponseFlags.Ephemeral });

      await interaction.deferReply({ flags: InteractionResponseFlags.Ephemeral });

      const oldRoles = target.roles.cache
        .filter(r => r.id !== interaction.guild.roles.everyone.id)
        .map(r => r.id);

      await target.roles.set([]).catch(() => {});
      const jailRole = interaction.guild.roles.cache.get(config.JAIL_ROLE);
      if (jailRole) await target.roles.add(jailRole).catch(() => {});

      saveJail(target.id, {
        userId: target.id, by: interaction.user.id, reason: motivo,
        duration: durMs, releaseAt: Date.now() + durMs, oldRoles,
      });

      const jailCh = interaction.guild.channels.cache.get(config.JAIL_CHANNEL);
      if (jailCh) {
        const embed = new EmbedBuilder()
          .setColor('#ff4444')
          .setTitle('🔒 Enviado a Prisión')
          .setDescription(`<@${target.id}> ha sido enviado a la cárcel.`)
          .addFields(
            { name: '👮 Enviado por', value: `<@${interaction.user.id}>`, inline: true },
            { name: '⏱️ Duración',    value: formatDuration(durMs),        inline: true },
            { name: '🕐 Sale en',     value: `<t:${Math.floor((Date.now()+durMs)/1000)}:R>`, inline: true },
            { name: '📋 Motivo',      value: motivo, inline: false },
          )
          .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
          .setFooter({ text: 'Vertex Studio · Sistema de Cárcel' })
          .setTimestamp();
        await jailCh.send({ content: `<@${target.id}>`, embeds: [embed] });
      }

      const logCh = interaction.guild.channels.cache.get(config.LOG_GENERAL);
      if (logCh) logCh.send(`🔒 **[CÁRCEL]** <@${target.id}> enviado por <@${interaction.user.id}> | Duración: ${formatDuration(durMs)} | Motivo: ${motivo}`);

      return interaction.editReply({ content: `✅ <@${target.id}> enviado a la cárcel por ${formatDuration(durMs)}.` });
    }

    // ── REMOVER ──
    if (sub === 'remover') {
      const motivo   = interaction.options.getString('motivo') || 'Liberación manual por staff';
      const jailData = getJail(target.id);

      if (!jailData) return interaction.reply({ content: '⚠️ Ese usuario no está en la cárcel.', flags: InteractionResponseFlags.Ephemeral });

      await interaction.deferReply({ flags: InteractionResponseFlags.Ephemeral });

      // Remove jail role
      const jailRole = interaction.guild.roles.cache.get(config.JAIL_ROLE);
      if (jailRole) await target.roles.remove(jailRole).catch(() => {});

      // Restore old roles
      for (const roleId of (jailData.oldRoles || [])) {
        const role = interaction.guild.roles.cache.get(roleId);
        if (role) await target.roles.add(role).catch(() => {});
      }

      deleteJail(target.id);

      // Message in jail channel
      const jailCh = interaction.guild.channels.cache.get(config.JAIL_CHANNEL);
      if (jailCh) {
        const embed = new EmbedBuilder()
          .setColor('#00ff88')
          .setTitle('🔓 Liberación Manual')
          .setDescription(`<@${target.id}> ha sido liberado manualmente.`)
          .addFields(
            { name: '👮 Liberado por',   value: `<@${interaction.user.id}>`, inline: true },
            { name: '👮 Enviado por',    value: `<@${jailData.by}>`,         inline: true },
            { name: '📋 Motivo liberación', value: motivo,                   inline: false },
            { name: '📋 Motivo original',   value: jailData.reason || 'N/A', inline: false },
          )
          .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
          .setFooter({ text: 'Vertex Studio · Sistema de Cárcel' })
          .setTimestamp();
        await jailCh.send({ content: `<@${target.id}>`, embeds: [embed] });
      }

      const logCh = interaction.guild.channels.cache.get(config.LOG_GENERAL);
      if (logCh) logCh.send(`🔓 **[LIBERADO]** <@${target.id}> liberado manualmente por <@${interaction.user.id}> | Motivo: ${motivo}`);

      return interaction.editReply({ content: `✅ <@${target.id}> ha sido liberado de la cárcel.` });
    }
  }
};
