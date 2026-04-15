import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getReport } from '../services/store.js';
import { isAdmin } from '../config.js';

export default {
  data: new SlashCommandBuilder().setName('report').setDescription('Relatório simples de vendas para admins'),
  async execute(interaction) {
    if (!isAdmin(interaction)) {
      await interaction.reply({
        content: 'Você não tem permissão para usar este comando.',
        flags: 64,
      });
      return;
    }

    const report = await getReport();
    const embed = new EmbedBuilder()
      .setTitle('Relatório de vendas')
      .setColor('#cc9933')
      .addFields(
        { name: 'Produtos cadastrados', value: `${report.productCount}`, inline: true },
        { name: 'Vendas totais', value: `${report.saleCount}`, inline: true },
        { name: 'Receita estimada', value: `${report.totalRevenue} pontos`, inline: true },
      );

    await interaction.reply({
      embeds: [embed],
      flags: 64,
    });
  },
};
