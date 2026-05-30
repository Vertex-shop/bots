const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, InteractionResponseFlags } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backup')
    .setDescription('Crea una copia JSON de las categorías y canales y la envía al canal seguridad')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({ content: '❌ No tienes permisos.', flags: InteractionResponseFlags.Ephemeral });
    }

    await interaction.deferReply({ flags: InteractionResponseFlags.Ephemeral });

    const guild = interaction.guild;

    // Collect categories
    const categories = guild.channels.cache
      .filter(c => c.type === ChannelType.GuildCategory)
      .sort((a, b) => a.position - b.position)
      .map(cat => ({ id: cat.id, name: cat.name, position: cat.position }));

    // Collect channels with parent info
    const channels = guild.channels.cache
      .filter(c => c.type !== ChannelType.GuildCategory)
      .sort((a, b) => a.position - b.position)
      .map(ch => ({
        id: ch.id,
        name: ch.name,
        type: ch.type,
        parentId: ch.parentId || null,
        parentName: ch.parent ? ch.parent.name : null,
        topic: ch.topic || null,
        nsfw: ch.nsfw || false,
        position: ch.position,
        rateLimitPerUser: ch.rateLimitPerUser || 0,
      }));

    const backup = {
      guildId: guild.id,
      guildName: guild.name,
      createdAt: Date.now(),
      categories,
      channels,
    };

    const json = JSON.stringify(backup, null, 2);

    // Find or create seguridad channel
    let seguridadCh = guild.channels.cache.find(c => c.name === 'seguridad' && c.type === ChannelType.GuildText);
    if (!seguridadCh) {
      try {
        seguridadCh = await guild.channels.create({ name: 'seguridad', type: ChannelType.GuildText, reason: 'Canal de seguridad para backups' });
      } catch (err) {
        return interaction.editReply({ content: '❌ No pude crear el canal `seguridad`. Revisa permisos del bot.' });
      }
    }

    try {
      await seguridadCh.send({ files: [{ attachment: Buffer.from(json, 'utf8'), name: `channels-backup-${guild.id}.json` }] });
      await interaction.editReply({ content: '✅ Backup enviado al canal #seguridad.' });
    } catch (err) {
      await interaction.editReply({ content: '❌ Error al enviar el backup. Revisa permisos y tamaño del mensaje.' });
    }
  }
};
