import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getProducts } from '../services/store.js';

export default {
  data: new SlashCommandBuilder().setName('products').setDescription('Lista os produtos disponíveis'),
  async execute(interaction) {
    const products = await getProducts();
    if (!products.length) {
      await interaction.reply({
        content: 'Nenhum produto disponível no momento.',
        flags: 64,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle('Produtos disponíveis')
      .setColor('#0066cc')
      .setDescription(
        products
          .map((product) => `**${product.name}** — ${product.price} pontos\n${product.description}`)
          .join('\n\n'),
      );

    await interaction.reply({ embeds: [embed] });
  },
};
