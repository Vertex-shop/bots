const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, InteractionResponseFlags } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Envía el panel de tickets al canal actual'),

  async execute(interaction) {
    if (!interaction.member.permissions.has('ManageChannels')) {
      return interaction.reply({ content: '❌ No tienes permisos.', flags: InteractionResponseFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: InteractionResponseFlags.Ephemeral });

    const embed = new EmbedBuilder()
      .setColor('#00f5ff')
      .setTitle('🎫 Sistema de Tickets — Vertex Studio')
      .setDescription(
        '> ¿Necesitas ayuda o quieres realizar una compra?\n\n' +
        '**Selecciona el tipo de ticket** en el menú de abajo.\n' +
        'Un miembro del staff te atenderá lo antes posible.\n\n' +
        '💎 **Comprar Robux** — Robux al mejor precio\n' +
        '🎮 **Comprar Cuentas** — Fortnite, GTA, Roblox y más\n' +
        '🔧 **Soporte Interno** — Problemas, dudas o reportes\n' +
        '🐾 **Steal a Brainrot** — Animales y packs del juego\n' +
        '📋 **Otros** — Cualquier otra consulta\n\n' +
        '━━━━━━━━━━━━━━━━━━━━━━\n' +
        '*Solo abre un ticket si realmente lo necesitas.*'
      )
      .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
      .setFooter({ text: 'Vertex Studio · All Shop', iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('ticket_select')
        .setPlaceholder('📂 Selecciona el tipo de ticket...')
        .addOptions([
          { label: 'Comprar Robux',    value: 'ticket_robux',    emoji: '💎', description: 'Compra Robux para tu cuenta de Roblox' },
          { label: 'Comprar Cuentas',  value: 'ticket_cuentas',  emoji: '🎮', description: 'Cuentas de Fortnite, GTA, Roblox, etc.' },
          { label: 'Soporte Interno',  value: 'ticket_soporte',  emoji: '🔧', description: 'Ayuda, reportes o problemas internos' },
          { label: 'Steal a Brainrot', value: 'ticket_brainrot', emoji: '🐾', description: 'Animales y packs de Steal a Brainrot' },
          { label: 'Otros',            value: 'ticket_otros',    emoji: '📋', description: 'Cualquier otra consulta o pregunta' },
        ])
    );

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.editReply({ content: '✅ Panel de tickets enviado.' });
  }
};
