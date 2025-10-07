import { Context } from 'telegraf';
import { getSession } from '../configs/session';
import { getLocale } from '../configs/localization';
import { getMainMenuKeyboard } from '../keyboard/keyboards';

export const startCommand = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  await ctx.reply(
    `${locale.greeting}\n\n${locale.menu}`,
    getMainMenuKeyboard(session.language)
  );
};

