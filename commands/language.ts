import { Context } from 'telegraf';
import { getSession, updateSession } from '../configs/session';
import { getLocale, Language } from '../configs/localization';
import { getLanguageKeyboard, getMainMenuKeyboard } from '../keyboard/keyboards';

export const handleLanguageMenu = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  await ctx.reply(locale.languageMenu.title, getLanguageKeyboard(session.language));
};

export const handleLanguageChange = async (ctx: Context, newLanguage: Language) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  updateSession(userId, { language: newLanguage });
  const locale = getLocale(newLanguage);

  await ctx.reply(locale.languageMenu.changed, getMainMenuKeyboard(newLanguage));
};

