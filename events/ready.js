const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { startJailScheduler } = require('../utils/jailScheduler');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Bot conectado como ${client.user.tag}`);

    const commands = [];
    const slashDir = path.join(__dirname, '../slashCommands');
    
    if (fs.existsSync(slashDir)) {
      const slashFiles = fs.readdirSync(slashDir).filter(f => f.endsWith('.js'));
      
      for (const file of slashFiles) {
        try {
          const mod = require(path.join(slashDir, file));
          if (mod.data) {
            commands.push(mod.data.toJSON());
          } else {
            for (const key of Object.keys(mod)) {
              if (mod[key]?.data) commands.push(mod[key].data.toJSON());
            }
          }
        } catch (e) {
          console.error(`⚠️ Error cargando comando ${file}:`, e.message);
        }
      }
    }

    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    
    try {
      const guildId = process.env.GUILD_ID;
      
      if (guildId) {
        await rest.put(Routes.applicationGuildCommands(client.user.id, guildId), { body: commands });
        console.log(`✅ ${commands.length} comandos registrados en el servidor`);
      } else {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log(`✅ ${commands.length} comandos registrados globalmente`);
      }
    } catch (e) {
      console.warn(`⚠️ Advertencia al registrar comandos:`, e.message);
    }

    // Iniciar scheduler de cárcel
    try {
      startJailScheduler(client);
      console.log(`✅ Scheduler de cárcel iniciado`);
    } catch (e) {
      console.error(`❌ Error iniciando scheduler:`, e.message);
    }
  }
};
