import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { createPaymentRequest, createDownloadUrl, getProductByName } from '../services/store.js';
import { createPaymentLink } from '../services/paymentGateway.js';
import { config } from '../config.js';

export default {
  data: new SlashCommandBuilder()
    .setName('buy')
    .setDescription('Inicia o pagamento e envia o link para o comprador')
    .addStringOption((option) =>
      option.setName('name').setDescription('Nome do produto').setRequired(true),
    ),
  async execute(interaction) {
    const query = interaction.options.getString('name', true);
    await interaction.deferReply({ flags: 64 });

    const product = await getProductByName(query);
    if (!product) {
      await interaction.editReply({ content: 'Produto não encontrado. Verifique o nome e tente novamente.' });
      return;
    }

    const paymentLink = await createPaymentLink(product, interaction.user);
    await createPaymentRequest({
      productId: product.id,
      buyerId: interaction.user.id,
      buyerTag: interaction.user.tag,
      price: product.price,
      paymentLink,
    });

    const dmEmbed = new EmbedBuilder()
      .setTitle('Pagamento iniciado')
      .setDescription(`Para concluir sua compra de **${product.name}**, use o link abaixo:`)
      .addFields(
        { name: 'Valor', value: `${product.price} pontos`, inline: true },
        { name: 'Link de pagamento', value: paymentLink },
      )
      .setColor('#22bb33');

    try {
      await interaction.user.send({ embeds: [dmEmbed] });
    } catch (error) {
      console.warn('[Buy] não foi possível enviar DM ao comprador:', error);
      await interaction.editReply({ content: 'Não foi possível enviar DM. Verifique suas configurações de privacidade.' });
      return;
    }

    const alertMessage = `Novo pedido de pagamento: **${product.name}** por ${product.price} pontos\nComprador: ${interaction.user.tag}`;
    for (const adminId of config.ADMIN_USER_IDS) {
      const adminUser = await interaction.client.users.fetch(adminId).catch(() => null);
      if (adminUser) {
        await adminUser.send(alertMessage).catch(() => null);
      }
    }

    await interaction.editReply({ content: 'Link de pagamento enviado por DM. Aguarde a confirmação do pagamento.' });
  },
};
