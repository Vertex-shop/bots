const { SlashCommandBuilder, EmbedBuilder, InteractionResponseFlags } = require('discord.js');
const { getProfile, saveProfile } = require('../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nota')
    .setDescription('Gestiona notas administrativas de un usuario')
    .addSubcommand(sub => sub
      .setName('añadir')
      .setDescription('Añade una nota a un usuario')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(true))
      .addStringOption(o => o.setName('texto').setDescription('Contenido de la nota').setRequired(true))
    )
    .addSubcommand(sub => sub
      .setName('quitar')
      .setDescription('Elimina una nota por número')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(true))
      .addIntegerOption(o => o.setName('numero').setDescription('Número de nota (ver con /perfil)').setRequired(true))
    )
    .addSubcommand(sub => sub
      .setName('ver')
      .setDescription('Ver notas de un usuario')
      .addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(true))
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageMessages')) {
      return interaction.reply({ content: '❌ Sin permisos.', flags: InteractionResponseFlags.Ephemeral });
    }

    const sub    = interaction.options.getSubcommand();
    const target = interaction.options.getUser('usuario');
    const profile = getProfile(target.id);
    if (!profile.notes) profile.notes = [];

    if (sub === 'añadir') {
      const texto = interaction.options.getString('texto');
      profile.notes.push({ text: texto, by: interaction.user.id, at: Date.now() });
      saveProfile(target.id, profile);
      return interaction.reply({ content: `✅ Nota añadida a <@${target.id}>: *${texto}*`, flags: InteractionResponseFlags.Ephemeral });
    }

    if (sub === 'quitar') {
      const num = interaction.options.getInteger('numero') - 1;
      if (num < 0 || num >= profile.notes.length) {
        return interaction.reply({ content: '❌ Número de nota inválido.', flags: InteractionResponseFlags.Ephemeral });
      }
      const removed = profile.notes.splice(num, 1)[0];
      saveProfile(target.id, profile);
      return interaction.reply({ content: `✅ Nota eliminada de <@${target.id}>: *${removed.text}*`, flags: InteractionResponseFlags.Ephemeral });
    }

    if (sub === 'ver') {
      const notes = profile.notes.length > 0
        ? profile.notes.map((n, i) => `**${i+1}.** ${n.text} *(por <@${n.by}> — <t:${Math.floor(n.at/1000)}:R>)*`).join('\n')
        : '*Sin notas*';
      const embed = new EmbedBuilder()
        .setColor('#ffe500')
        .setTitle(`📝 Notas de ${target.username}`)
        .setDescription(notes)
        .setTimestamp();
      return interaction.reply({ embeds: [embed], flags: InteractionResponseFlags.Ephemeral });
    }
  }
};
