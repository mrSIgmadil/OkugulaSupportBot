import dotenv from 'dotenv';

dotenv.config();

export const config = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  supportNumber: process.env.SUPPORT_NUMBER || '',
};

if (!config.telegramToken) {
  throw new Error('TELEGRAM_BOT_TOKEN is not defined in .env file');
}

