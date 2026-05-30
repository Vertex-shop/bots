const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, InteractionResponseFlags } = require('discord.js');
const config = require('../config');

// ── BAN ──
const ban = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banea a un usuario del servidor')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('usuario').setDescription('Usuario a banear').setRequired(true))
    .addStringOption(o => o.setName('motivo').setDescription('Motivo del ban').setRequired(false))
    .addIntegerOption(o => o.setName('dias').setDescription('Días de mensajes a borrar (0-7)').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('usuario');
    const motivo = interaction.options.getString('motivo') || 'Sin motivo';
    const dias   = interaction.options.getInteger('dias') || 0;

    if (!target) return interaction.reply({ content: '❌ Usuario no encontrado.', flags: InteractionResponseFlags.Ephemeral });
    if (!target.bannable) return interaction.reply({ content: '❌ No puedo banear a este usuario.', flags: InteractionResponseFlags.Ephemeral });

    await target.ban({ reason: motivo, deleteMessageDays: dias });

    const embed = new EmbedBuilder()
      .setColor('#ff0000')
      .setTitle('🔨 Usuario Baneado')
      .addFields(
        { name: 'Usuario',    value: `${target.user.tag} (<@${target.id}>)`, inline: true },
        { name: 'Baneado por', value: `<@${interaction.user.id}>`,           inline: true },
        { name: 'Motivo',     value: motivo,                                  inline: false },
      )
      .setTimestamp();

    const logCh = interaction.guild.channels.cache.get(config.LOG_MOD);
    if (logCh) logCh.send({ embeds: [embed] });

    return interaction.reply({ embeds: [embed] });
  }
};

// ── KICK ──
const kick = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa a un usuario del servidor')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('usuario').setDescription('Usuario a expulsar').setRequired(true))
    .addStringOption(o => o.setName('motivo').setDescription('Motivo').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('usuario');
    const motivo = interaction.options.getString('motivo') || 'Sin motivo';

    if (!target) return interaction.reply({ content: '❌ Usuario no encontrado.', flags: InteractionResponseFlags.Ephemeral });
    if (!target.kickable) return interaction.reply({ content: '❌ No puedo expulsar a este usuario.', flags: InteractionResponseFlags.Ephemeral });

    await target.kick(motivo);

    const embed = new EmbedBuilder()
      .setColor('#ff6600')
      .setTitle('👢 Usuario Expulsado')
      .addFields(
        { name: 'Usuario',      value: `${target.user.tag} (<@${target.id}>)`, inline: true },
        { name: 'Expulsado por', value: `<@${interaction.user.id}>`,            inline: true },
        { name: 'Motivo',       value: motivo,                                   inline: false },
      )
      .setTimestamp();

    const logCh = interaction.guild.channels.cache.get(config.LOG_MOD);
    if (logCh) logCh.send({ embeds: [embed] });

    return interaction.reply({ embeds: [embed] });
  }
};

// ── SAY ──
const say = {
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Envía un mensaje como el bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(o => o.setName('mensaje').setDescription('Mensaje a enviar').setRequired(true))
    .addChannelOption(o => o.setName('canal').setDescription('Canal destino (opcional)').setRequired(false)),

  async execute(interaction) {
    const msg   = interaction.options.getString('mensaje');
    const canal = interaction.options.getChannel('canal') || interaction.channel;

    await canal.send(msg);
    return interaction.reply({ content: '✅ Mensaje enviado.', flags: InteractionResponseFlags.Ephemeral });
  }
};

// ── PING ──
const ping = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Muestra el ping del bot'),

  async execute(interaction) {
    const latency = Date.now() - interaction.createdTimestamp;
    const apiPing = Math.round(interaction.client.ws.ping);
    const embed = new EmbedBuilder()
      .setColor('#00f5ff')
      .setTitle('🏓 Pong!')
      .addFields(
        { name: '⚡ Latencia',  value: `${latency}ms`,  inline: true },
        { name: '💡 API Ping',  value: `${apiPing}ms`,  inline: true },
      )
      .setTimestamp();
    return interaction.reply({ embeds: [embed] });
  }
};

// ── MIEMBROS ──
const miembros = {
  data: new SlashCommandBuilder()
    .setName('miembros')
    .setDescription('Muestra la cantidad de miembros del servidor'),

  async execute(interaction) {
    const guild = interaction.guild;
    await guild.members.fetch();
    const total  = guild.memberCount;
    const bots   = guild.members.cache.filter(m => m.user.bot).size;
    const humans = total - bots;

    const embed = new EmbedBuilder()
      .setColor('#00f5ff')
      .setTitle(`👥 Miembros — ${guild.name}`)
      .addFields(
        { name: '👤 Humanos', value: String(humans), inline: true },
        { name: '🤖 Bots',    value: String(bots),   inline: true },
        { name: '📊 Total',   value: String(total),  inline: true },
      )
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .setTimestamp();
    return interaction.reply({ embeds: [embed] });
  }
};

module.exports = { ban, kick, say, ping, miembros };
