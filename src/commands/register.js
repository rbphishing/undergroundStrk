import { REST, Routes } from 'discord.js';
import { config } from '../config.js';
import { commandData } from './index.js';

export const registerCommands = async () => {
  const rest = new REST({ version: '10' }).setToken(config.DISCORD_TOKEN);
  await rest.put(Routes.applicationGuildCommands(config.DISCORD_CLIENT_ID, config.DISCORD_GUILD_ID), {
    body: commandData,
  });
};
