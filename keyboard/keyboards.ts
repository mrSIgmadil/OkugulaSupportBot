import { Markup } from 'telegraf';
import { getLocale, Language } from '../configs/localization';

export const getMainMenuKeyboard = (language: Language) => {
  const locale = getLocale(language);
  return Markup.keyboard([
    [locale.mainMenu.changeLanguage],
    [locale.mainMenu.fileComplaint],
    [locale.mainMenu.joinTeam],
  ]).resize();
};

export const getLanguageKeyboard = (language: Language) => {
  const locale = getLocale(language);
  return Markup.keyboard([
    [locale.languageMenu.russian],
    [locale.languageMenu.english],
    [locale.languageMenu.kyrgyz],
    [locale.buttons.back],
  ]).resize();
};

export const getComplaintReasonsKeyboard = (language: Language) => {
  const locale = getLocale(language);
  return Markup.keyboard([
    [locale.complaint.reasons.service],
    [locale.complaint.reasons.quality],
    [locale.complaint.reasons.delivery],
    [locale.complaint.reasons.other],
    [locale.buttons.cancel],
  ]).resize();
};

export const getCancelKeyboard = (language: Language) => {
  const locale = getLocale(language);
  return Markup.keyboard([[locale.buttons.cancel]]).resize();
};

export const removeKeyboard = () => {
  return Markup.removeKeyboard();
};

