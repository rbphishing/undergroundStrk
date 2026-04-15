import { commandModules } from './commands/index.js';
import { error } from './logger.js';

export const handleInteraction = async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commandModules.find((item) => item.data.name === interaction.commandName);
  if (!command) {
    await interaction.reply({
      content: 'Comando não encontrado.',
      flags: 64,
    });
    return;
  }

  try {
    await command.execute(interaction);
  } catch (err) {
    error('Erro ao executar comando:', err);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: 'Erro interno ao processar o comando.',
        flags: 64,
      });
    } else {
      await interaction.editReply({ content: 'Erro interno ao processar o comando.' });
    }
  }
};
