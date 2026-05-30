const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('info')
    .setDescription('Información completa del bot, comandos y sitio web'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#00f5ff')
      .setAuthor({ name: 'Vertex Studio Bot', iconURL: interaction.client.user.displayAvatarURL() })
      .setTitle('📖 Información del Bot')
      .setDescription(
        '> Bot oficial de **Vertex Studio** y **All Shop**.\n' +
        '> Gestión de tickets, cárcel, perfiles administrativos y más.\n\n' +
        '🌐 **Sitio Web:** [vertex-shop.github.io/web](https://vertex-shop.github.io/web/)\n' +
        '💬 **Discord:** [discord.gg/HXmBPjH46S](https://discord.gg/HXmBPjH46S)\n' +
        '👤 **Dueño:** `erickk11` · ID `1186009664308117635`'
      )
      .addFields(
        {
          name: '🎫 Sistema de Tickets',
          value:
            '`/panel` — Envía el panel de tickets al canal\n' +
            '> Al abrir un ticket se crea un canal privado con botones de **Cerrar** y **Reclamar**',
          inline: false,
        },
        {
          name: '🔒 Sistema de Cárcel',
          value:
            '`/carcel enviar @user duración motivo` — Envía a cárcel (ej: `2h`, `30m`, `1h30m`)\n' +
            '`/carcel remover @user motivo` — Libera manualmente a un usuario\n' +
            '> La salida es automática al terminar el tiempo',
          inline: false,
        },
        {
          name: '👤 Perfiles Admin',
          value:
            '`/perfil [@user]` — Ver tickets atendidos, notas y sanciones\n' +
            '`/nota añadir/quitar/ver @user` — Gestión de notas\n' +
            '`/sancion añadir/quitar/ver @user` — Gestión de sanciones',
          inline: false,
        },
        {
          name: '🛡️ Moderación',
          value:
            '`/ban @user motivo` — Banear usuario *(requiere Ban Members)*\n' +
            '`/kick @user motivo` — Expulsar usuario *(requiere Kick Members)*\n' +
            '`/say mensaje [#canal]` — Enviar mensaje como el bot',
          inline: false,
        },
        {
          name: '📊 Generales',
          value:
            '`/ping` — Latencia del bot\n' +
            '`/miembros` — Total de miembros del servidor\n' +
            '`/info` — Esta pantalla',
          inline: false,
        },
      )
      .setThumbnail(interaction.client.user.displayAvatarURL({ size: 256 }))
      .setFooter({ text: 'Vertex Studio · All Shop', iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('🌐 Sitio Web')
        .setStyle(ButtonStyle.Link)
        .setURL('https://vertex-shop.github.io/web/'),
      new ButtonBuilder()
        .setLabel('💬 Discord')
        .setStyle(ButtonStyle.Link)
        .setURL('https://discord.gg/HXmBPjH46S'),
    );

    return interaction.reply({ embeds: [embed], components: [row] });
  }
};
