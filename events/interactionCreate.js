const {
  EmbedBuilder, PermissionFlagsBits, ChannelType,
  ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder,
  InteractionResponseFlags
} = require('discord.js');
const config = require('../config');
const { getTicket, saveTicket, deleteTicket, getProfile, saveProfile } = require('../utils/db');

const TICKET_TYPES = {
  ticket_robux:    { label: '💎 Comprar Robux',     color: '#00f5ff', emoji: '💎', desc: 'Compra Robux para tu cuenta de Roblox al mejor precio.' },
  ticket_cuentas:  { label: '🎮 Comprar Cuentas',   color: '#7b2fff', emoji: '🎮', desc: 'Cuentas de Fortnite, GTA, Roblox y más.' },
  ticket_soporte:  { label: '🔧 Soporte Interno',   color: '#ff6600', emoji: '🔧', desc: 'Problemas, dudas o reportes internos.' },
  ticket_brainrot: { label: '🐾 Steal a Brainrot',  color: '#ff00a0', emoji: '🐾', desc: 'Animales y packs de Steal a Brainrot.' },
  ticket_otros:    { label: '📋 Otros',              color: '#ffe500', emoji: '📋', desc: 'Cualquier otra consulta o pregunta.' },
};

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {

    // ── SLASH COMMANDS ──
    if (interaction.isChatInputCommand()) {
      const cmd = client.slashCommands.get(interaction.commandName);
      if (cmd) return cmd.execute(interaction, client);
      return;
    }

    // ── STRING SELECT (ticket type selector) ──
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {
      const type = interaction.values[0];
      const info = TICKET_TYPES[type];
      if (!info) return;

      await interaction.deferReply({ flags: InteractionResponseFlags.Ephemeral });

      const guild = interaction.guild;
      const user  = interaction.user;

      // Check if user already has open ticket
      const existing = guild.channels.cache.find(
        c => c.topic && c.topic.includes(`Ticket de ${user.id}`)
      );
      if (existing) {
        return interaction.editReply({ content: `⚠️ Ya tienes un ticket abierto: <#${existing.id}>` });
      }

      // Create ticket channel
      const safeName = user.username.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 20);
      const ticketChannel = await guild.channels.create({
        name: `ticket-${safeName}`,
        type: ChannelType.GuildText,
        parent: config.TICKET_CATEGORY,
        topic: `Ticket de ${user.id} | Tipo: ${info.label}`,
        permissionOverwrites: [
          { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
          { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
          { id: config.STAFF_PING_ROLE, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ],
      });

      // Save ticket
      saveTicket(ticketChannel.id, {
        userId: user.id, username: user.username,
        type: info.label, createdAt: Date.now(), claimedBy: null,
      });

      // Ping staff → delete after 2s
      const pingMsg = await ticketChannel.send({ content: `<@&${config.STAFF_PING_ROLE}>` });
      setTimeout(() => pingMsg.delete().catch(() => {}), 2000);

      // Welcome embed with close/claim buttons
      const embed = new EmbedBuilder()
        .setColor(info.color)
        .setTitle(`${info.emoji} Ticket — ${info.label}`)
        .setDescription(
          `Hola <@${user.id}>, gracias por abrir un ticket.\n\n` +
          `📌 **${info.desc}**\n\n` +
          `Un miembro del staff te atenderá lo antes posible.\n` +
          `> Describe tu consulta con el mayor detalle posible.`
        )
        .addFields(
          { name: '🎫 Tipo',         value: info.label,      inline: true },
          { name: '👤 Solicitante',  value: `<@${user.id}>`, inline: true },
          { name: '📅 Creado',       value: `<t:${Math.floor(Date.now()/1000)}:R>`, inline: true },
        )
        .setThumbnail(user.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: 'Vertex Studio · Sistema de Tickets' })
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Cerrar Ticket').setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('ticket_claim').setLabel('✋ Reclamar Ticket').setStyle(ButtonStyle.Primary),
      );

      await ticketChannel.send({ embeds: [embed], components: [row] });

      // Log
      const logCh = guild.channels.cache.get(config.LOG_CHANNELS);
      if (logCh) {
        const logEmbed = new EmbedBuilder()
          .setColor('#00f5ff')
          .setTitle('🎫 Nuevo Ticket Creado')
          .addFields(
            { name: 'Canal',   value: `<#${ticketChannel.id}>`, inline: true },
            { name: 'Usuario', value: `<@${user.id}>`,           inline: true },
            { name: 'Tipo',    value: info.label,                 inline: true },
          )
          .setTimestamp();
        logCh.send({ embeds: [logEmbed] });
      }

      return interaction.editReply({ content: `✅ Tu ticket fue creado: <#${ticketChannel.id}>` });
    }

    // ── BUTTONS ──
    if (interaction.isButton()) {

      // ── CLOSE TICKET ──
      if (interaction.customId === 'ticket_close') {
        const ticket = getTicket(interaction.channel.id);
        if (!ticket) return interaction.reply({ content: '❌ No se encontró info de este ticket.', flags: InteractionResponseFlags.Ephemeral });

        await interaction.reply({ content: '🔒 Cerrando ticket en **5 segundos**...' });

        const logCh = interaction.guild.channels.cache.get(config.LOG_CHANNELS);
        if (logCh) {
          const logEmbed = new EmbedBuilder()
            .setColor('#ff4444')
            .setTitle('🔒 Ticket Cerrado')
            .addFields(
              { name: 'Canal',       value: interaction.channel.name,       inline: true },
              { name: 'Usuario',     value: `<@${ticket.userId}>`,           inline: true },
              { name: 'Cerrado por', value: `<@${interaction.user.id}>`,     inline: true },
              { name: 'Tipo',        value: ticket.type,                     inline: true },
            )
            .setTimestamp();
          logCh.send({ embeds: [logEmbed] });
        }

        deleteTicket(interaction.channel.id);
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
        return;
      }

      // ── CLAIM TICKET ──
      if (interaction.customId === 'ticket_claim') {
        const ticket = getTicket(interaction.channel.id);
        if (!ticket) return interaction.reply({ content: '❌ No se encontró info de este ticket.', flags: InteractionResponseFlags.Ephemeral });

        if (ticket.claimedBy) {
          return interaction.reply({ content: `⚠️ Este ticket ya fue reclamado por <@${ticket.claimedBy}>.`, flags: InteractionResponseFlags.Ephemeral });
        }

        ticket.claimedBy = interaction.user.id;
        ticket.claimedAt = Date.now();
        saveTicket(interaction.channel.id, ticket);

        // Update staff profile counter
        const profile = getProfile(interaction.user.id);
        profile.ticketsClaimed = (profile.ticketsClaimed || 0) + 1;
        saveProfile(interaction.user.id, profile);

        const claimEmbed = new EmbedBuilder()
          .setColor('#00ff88')
          .setDescription(`✅ Ticket reclamado por <@${interaction.user.id}>.\n¡Espera, pronto serás atendido!`)
          .setTimestamp();

        // Disable claim button on original message
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Cerrar Ticket').setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('ticket_claim')
            .setLabel(`✋ Reclamado por ${interaction.user.username}`)
            .setStyle(ButtonStyle.Success)
            .setDisabled(true),
        );

        await interaction.message.edit({ components: [row] }).catch(() => {});
        return interaction.reply({ embeds: [claimEmbed] });
      }
    }
  }
};
