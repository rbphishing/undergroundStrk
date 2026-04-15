import dotenv from 'dotenv';

dotenv.config();

const requiredKeys = [
  'DISCORD_TOKEN',
  'DISCORD_CLIENT_ID',
  'DISCORD_GUILD_ID',
  'SUPABASE_URL',
  'SUPABASE_KEY',
];

const missingKeys = requiredKeys.filter((key) => !process.env[key]);
if (missingKeys.length > 0) {
  throw new Error(`Missing environment variables: ${missingKeys.join(', ')}`);
}

const parseCsv = (value) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const config = {
  DISCORD_TOKEN: process.env.DISCORD_TOKEN,
  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
  DISCORD_GUILD_ID: process.env.DISCORD_GUILD_ID,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_KEY: process.env.SUPABASE_KEY,
  ADMIN_USER_IDS: parseCsv(process.env.ADMIN_USER_IDS || ''),
  ADMIN_ROLE_IDS: parseCsv(process.env.ADMIN_ROLE_IDS || ''),
  STORAGE_BUCKET: process.env.STORAGE_BUCKET || 'freefire-files',
  PAYMENT_PROVIDER: process.env.PAYMENT_PROVIDER || 'none',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_SUCCESS_URL: process.env.STRIPE_SUCCESS_URL,
  STRIPE_CANCEL_URL: process.env.STRIPE_CANCEL_URL,
  APP_URL: process.env.APP_URL || '',
};

export const isAdmin = (interaction) => {
  const userId = interaction.user.id;
  if (config.ADMIN_USER_IDS.includes(userId)) return true;
  if (!interaction.member) return false;
  if (config.ADMIN_ROLE_IDS.length === 0) return false;

  const memberRoles = interaction.member.roles?.cache?.map((role) => role.id) || [];
  return memberRoles.some((roleId) => config.ADMIN_ROLE_IDS.includes(roleId));
};
