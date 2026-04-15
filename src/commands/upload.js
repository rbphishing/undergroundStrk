import { SlashCommandBuilder } from 'discord.js';
import { createProduct, uploadFile } from '../services/store.js';
import { isAdmin } from '../config.js';

export default {
  data: new SlashCommandBuilder()
    .setName('upload')
    .setDescription('Cadastra um produto com arquivo no sistema')
    .addStringOption((option) =>
      option.setName('name').setDescription('Nome do produto').setRequired(true),
    )
    .addStringOption((option) =>
      option.setName('description').setDescription('Descrição do produto').setRequired(true),
    )
    .addIntegerOption((option) =>
      option.setName('price').setDescription('Preço em pontos').setRequired(true),
    )
    .addAttachmentOption((option) =>
      option.setName('file').setDescription('Arquivo do jogo').setRequired(true),
    ),
  async execute(interaction) {
    if (!isAdmin(interaction)) {
      await interaction.reply({
        content: 'Você não tem permissão para usar este comando.',
        flags: 64,
      });
      return;
    }

    const name = interaction.options.getString('name', true);
    const description = interaction.options.getString('description', true);
    const price = interaction.options.getInteger('price', true);
    const attachment = interaction.options.getAttachment('file', true);

    await interaction.deferReply({ flags: 64 });
    const storagePath = await uploadFile(attachment);
    await createProduct({
      name,
      description,
      price,
      storagePath,
      fileName: attachment.name,
      createdBy: interaction.user.tag,
    });

    await interaction.editReply({ content: `Produto **${name}** cadastrado com sucesso.` });
  },
};
