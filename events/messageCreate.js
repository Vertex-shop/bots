const config = require('../config');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.content.startsWith(config.PREFIX)) return;

    const args = message.content.slice(config.PREFIX.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();

    const cmd = client.commands.get(commandName);
    if (!cmd) return;

    try {
      await cmd.execute(message, args, client);
    } catch (e) {
      console.error(e);
      message.reply('❌ Ocurrió un error ejecutando ese comando.').catch(() => {});
    }
  }
};
