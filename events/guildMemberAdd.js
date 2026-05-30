const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const ch = member.guild.channels.cache.get(config.WELCOME_CHANNEL);
    if (!ch) return;

    const embed = new EmbedBuilder()
      .setColor('#00f5ff')
      .setTitle(`⚡ ¡Bienvenido a Vertex Studio & All Shop!`)
      .setDescription(
        `> ¡Hola <@${member.id}>, nos alegra tenerte aquí! 🎉\n\n` +
        `**🎮 Vertex Studio** — Tienda digital:\n` +
        `> 💎 Robux · 🎯 Cuentas · 🐾 Steal a Brainrot · 🕹️ Videojuegos\n\n` +
        `**📦 All Shop** — Tienda física:\n` +
        `> 🎧 AirPods · 🔌 Cargadores iPhone · 🔋 Pilas portátiles · 📱 Accesorios\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `¿Tienes dudas? Abre un ticket y el staff te atenderá.\n` +
        `🌐 [Visita nuestra web](https://vertex-shop.github.io/web/)`
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '👥 Miembro #',      value: `${member.guild.memberCount}`, inline: true },
        { name: '📅 Cuenta creada',  value: `<t:${Math.floor(member.user.createdTimestamp/1000)}:R>`, inline: true },
        { name: '💬 Discord',        value: '[Únete al servidor](https://discord.gg/HXmBPjH46S)', inline: true },
      )
      .setFooter({ text: 'Vertex Studio · All Shop', iconURL: member.guild.iconURL() })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('🎫 Abrir Ticket')
        .setStyle(ButtonStyle.Link)
        .setURL('https://discord.gg/HXmBPjH46S'),
      new ButtonBuilder()
        .setLabel('🌐 Sitio Web')
        .setStyle(ButtonStyle.Link)
        .setURL('https://vertex-shop.github.io/web/'),
    );

    await ch.send({ content: `<@${member.id}>`, embeds: [embed], components: [row] });

    // Log
    const logCh = member.guild.channels.cache.get(config.LOG_GENERAL);
    if (logCh) {
      logCh.send(`📥 **[JOIN]** <@${member.id}> \`${member.user.tag}\` se unió. Miembro **#${member.guild.memberCount}**`);
    }
  }
};
