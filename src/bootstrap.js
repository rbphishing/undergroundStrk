import { Client, GatewayIntentBits, Partials, Collection } from 'discord.js';
import { config } from './config.js';
import { registerCommands } from './commands/register.js';
import { handleInteraction } from './handler.js';
import { info, warn, error } from './logger.js';
import { commandModules } from './commands/index.js';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.DirectMessages],
  partials: [Partials.Channel],
});

client.commands = new Collection();
commandModules.forEach((command) => client.commands.set(command.data.name, command));

const onClientReady = async () => {
  info(`Bot online como ${client.user.tag}`);
  try {
    await registerCommands();
    info('Comandos registrados no servidor.');
  } catch (err) {
    error('Falha ao registrar comandos:', err);
  }
};

client.once('ready', onClientReady);
client.once('clientReady', onClientReady);

client.on('interactionCreate', handleInteraction);

client.on('error', (err) => warn('Discord client error:', err));
client.on('shardError', (err) => warn('Discord shard error:', err));

await client.login(config.DISCORD_TOKEN);
