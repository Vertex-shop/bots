const { SlashCommandBuilder, EmbedBuilder, InteractionResponseFlags } = require('discord.js');
const { getProfile } = require('../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('perfil')
    .setDescription('Ver el perfil administrativo de un staff')
    .addUserOption(o => o.setName('usuario').setDescription('Usuario a consultar (deja vacío para verte a ti)').setRequired(false)),

  async execute(interaction) {
    const target  = interaction.options.getUser('usuario') || interaction.user;
    const profile = getProfile(target.id);
    const member  = await interaction.guild.members.fetch(target.id).catch(() => null);

    const sanctions = profile.sanctions?.length > 0
      ? profile.sanctions.map((s, i) => `**${i+1}.** ${s.type} — ${s.reason} *(por <@${s.by}> — <t:${Math.floor(s.at/1000)}:R>)*`).join('\n')
      : '*Sin sanciones registradas*';

    const notes = profile.notes?.length > 0
      ? profile.notes.map((n, i) => `**${i+1}.** ${n.text} *(por <@${n.by}> — <t:${Math.floor(n.at/1000)}:R>)*`).join('\n')
      : '*Sin notas*';

    const embed = new EmbedBuilder()
      .setColor('#00f5ff')
      .setTitle(`📊 Perfil Administrativo — ${target.username}`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '👤 Usuario',             value: `<@${target.id}>`,                        inline: true },
        { name: '🎫 Tickets Atendidos',   value: String(profile.ticketsClaimed || 0),       inline: true },
        { name: '📅 Cuenta creada',       value: `<t:${Math.floor(target.createdTimestamp/1000)}:R>`, inline: true },
        { name: '📝 Notas Administrativas', value: notes,     inline: false },
        { name: '⚠️ Sanciones',            value: sanctions,  inline: false },
      )
      .setFooter({ text: 'Vertex Studio · Panel Admin' })
      .setTimestamp();

    return interaction.reply({ embeds: [embed], flags: InteractionResponseFlags.Ephemeral });
  }
};
