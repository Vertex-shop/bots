const { SlashCommandBuilder, EmbedBuilder, InteractionResponseFlags } = require('discord.js');
const { getProfile, saveProfile } = require('../utils/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sancion')
    .setDescription('Gestiona sanciones de un usuario')
    .addSubcommand(sub => sub
      .setName('añadir')
      .setDescription('Añade una sanción')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(true))
      .addStringOption(o => o.setName('tipo').setDescription('Tipo de sanción').setRequired(true)
        .addChoices(
          { name: '⚠️ Advertencia', value: 'Advertencia' },
          { name: '🔇 Mute',        value: 'Mute' },
          { name: '🚫 Kick',        value: 'Kick' },
          { name: '🔨 Ban',         value: 'Ban' },
          { name: '🔒 Cárcel',      value: 'Cárcel' },
          { name: '📋 Otro',        value: 'Otro' },
        ))
      .addStringOption(o => o.setName('motivo').setDescription('Motivo').setRequired(true))
    )
    .addSubcommand(sub => sub
      .setName('quitar')
      .setDescription('Elimina una sanción por número')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(true))
      .addIntegerOption(o => o.setName('numero').setDescription('Número de sanción').setRequired(true))
    )
    .addSubcommand(sub => sub
      .setName('ver')
      .setDescription('Ver sanciones de un usuario')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(true))
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageMessages')) {
      return interaction.reply({ content: '❌ Sin permisos.', flags: InteractionResponseFlags.Ephemeral });
    }

    const sub     = interaction.options.getSubcommand();
    const target  = interaction.options.getUser('usuario');
    const profile = getProfile(target.id);
    if (!profile.sanctions) profile.sanctions = [];

    if (sub === 'añadir') {
      const tipo   = interaction.options.getString('tipo');
      const motivo = interaction.options.getString('motivo');
      profile.sanctions.push({ type: tipo, reason: motivo, by: interaction.user.id, at: Date.now() });
      saveProfile(target.id, profile);

      const logCh = interaction.guild.channels.cache.get(config.LOG_GENERAL);
      if (logCh) logCh.send(`⚠️ **[SANCIÓN]** <@${target.id}> | Tipo: ${tipo} | Motivo: ${motivo} | Por: <@${interaction.user.id}>`);

      return interaction.reply({ content: `✅ Sanción **${tipo}** añadida a <@${target.id}>: *${motivo}*`, flags: InteractionResponseFlags.Ephemeral });
    }

    if (sub === 'quitar') {
      const num = interaction.options.getInteger('numero') - 1;
      if (num < 0 || num >= profile.sanctions.length) {
        return interaction.reply({ content: '❌ Número inválido.', flags: InteractionResponseFlags.Ephemeral });
      }
      const removed = profile.sanctions.splice(num, 1)[0];
      saveProfile(target.id, profile);
      return interaction.reply({ content: `✅ Sanción eliminada de <@${target.id}>: *${removed.type} — ${removed.reason}*`, flags: InteractionResponseFlags.Ephemeral });
    }

    if (sub === 'ver') {
      const sanctions = profile.sanctions.length > 0
        ? profile.sanctions.map((s, i) => `**${i+1}.** ${s.type} — ${s.reason} *(por <@${s.by}> — <t:${Math.floor(s.at/1000)}:R>)*`).join('\n')
        : '*Sin sanciones*';
      const embed = new EmbedBuilder()
        .setColor('#ff4444')
        .setTitle(`⚠️ Sanciones de ${target.username}`)
        .setDescription(sanctions)
        .setTimestamp();
      return interaction.reply({ embeds: [embed], flags: InteractionResponseFlags.Ephemeral });
    }
  }
};
