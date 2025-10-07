import { Context } from 'telegraf';
import { getSession, updateSession, clearSessionInput } from '../configs/session';
import { getLocale } from '../configs/localization';
import { getComplaintReasonsKeyboard, getCancelKeyboard, getMainMenuKeyboard } from '../keyboard/keyboards';

export const handleComplaintStart = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  await ctx.reply(locale.complaint.title, getComplaintReasonsKeyboard(session.language));
};

export const handleComplaintReason = async (ctx: Context, reason: string) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  // Check if user selected "Other" option
  if (reason === locale.complaint.reasons.other) {
    updateSession(userId, { 
      awaitingInput: 'complaint_custom',
      complaint: { reason: '' }
    });
    await ctx.reply(locale.complaint.customReason, getCancelKeyboard(session.language));
  } else {
    // Submit complaint with predefined reason
    await submitComplaint(ctx, reason);
  }
};

export const handleComplaintCustomReason = async (ctx: Context, customReason: string) => {
  await submitComplaint(ctx, customReason);
};

const submitComplaint = async (ctx: Context, reason: string) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  // TODO: Send complaint to backend
  console.log('Complaint submitted:', {
    userId,
    username: ctx.from?.username,
    firstName: ctx.from?.first_name,
    lastName: ctx.from?.last_name,
    reason,
    timestamp: new Date().toISOString(),
  });

  // Clear previous messages (delete the question)
  try {
    if (ctx.message?.message_id) {
      await ctx.deleteMessage(ctx.message.message_id - 1);
    }
  } catch (error) {
    // Ignore if message cannot be deleted
  }

  clearSessionInput(userId);
  await ctx.reply(locale.complaint.success, getMainMenuKeyboard(session.language));
};

export const handleComplaintCancel = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  clearSessionInput(userId);
  await ctx.reply(locale.complaint.cancelled, getMainMenuKeyboard(session.language));
};

