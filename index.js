require('dotenv').config();
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { startJailScheduler } = require('./utils/jailScheduler');

// Validar token
if (!process.env.TOKEN) {
  console.error('❌ ERROR: TOKEN no configurado en .env');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel],
});

client.commands = new Collection();
client.slashCommands = new Collection();

// Cargar slash commands
const slashDir = path.join(__dirname, 'slashCommands');
if (fs.existsSync(slashDir)) {
  const slashFiles = fs.readdirSync(slashDir).filter(f => f.endsWith('.js'));
  for (const file of slashFiles) {
    try {
      const mod = require(path.join(slashDir, file));
      if (mod.data) {
        client.slashCommands.set(mod.data.name, mod);
      } else {
        for (const key of Object.keys(mod)) {
          if (mod[key]?.data) client.slashCommands.set(mod[key].data.name, mod[key]);
        }
      }
    } catch (e) {
      console.error(`⚠️ Error cargando comando ${file}:`, e.message);
    }
  }
}

// Cargar eventos
const eventsDir = path.join(__dirname, 'events');
if (fs.existsSync(eventsDir)) {
  const eventFiles = fs.readdirSync(eventsDir).filter(f => f.endsWith('.js'));
  for (const file of eventFiles) {
    try {
      const mod = require(path.join(eventsDir, file));
      const events = Array.isArray(mod) ? mod : [mod];
      for (const event of events) {
        if (!event.name) continue;
        if (event.once) {
          client.once(event.name, (...args) => event.execute(...args, client));
        } else {
          client.on(event.name, (...args) => event.execute(...args, client));
        }
      }
    } catch (e) {
      console.error(`⚠️ Error cargando evento ${file}:`, e.message);
    }
  }
}

// Manejador de errores
client.on('error', error => {
  console.error('❌ Error del cliente:', error);
});

process.on('unhandledRejection', error => {
  console.error('❌ Promesa rechazada sin manejar:', error);
});

client.login(process.env.TOKEN).catch(err => {
  console.error('❌ Error al conectar el bot:', err.message);
  process.exit(1);
});
