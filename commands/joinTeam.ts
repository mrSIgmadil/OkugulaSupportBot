import { Context } from "telegraf";
import {
  getSession,
  updateSession,
  clearSessionInput,
} from "../configs/session";
import { getLocale } from "../configs/localization";
import { getCancelKeyboard, getMainMenuKeyboard } from "../keyboard/keyboards";
import {
  generateTicketNumber,
  formatDate,
  getExpectedResponseTime,
  getBusinessHours,
} from "../utils/helpers";

export const handleJoinTeamStart = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  updateSession(userId, {
    awaitingInput: "team_name",
    teamApplication: {},
  });

  await ctx.reply(locale.joinTeam.askName, getCancelKeyboard(session.language));
};

export const handleTeamApplicationInput = async (
  ctx: Context,
  text: string
) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  if (!session.teamApplication) {
    session.teamApplication = {};
  }

  switch (session.awaitingInput) {
    case "team_name":
      session.teamApplication.name = text;
      updateSession(userId, {
        awaitingInput: "team_contact",
        teamApplication: session.teamApplication,
      });
      await ctx.reply(
        locale.joinTeam.askContact,
        getCancelKeyboard(session.language)
      );
      break;

    case "team_contact":
      session.teamApplication.contact = text;
      updateSession(userId, {
        awaitingInput: "team_reason",
        teamApplication: session.teamApplication,
      });
      await ctx.reply(
        locale.joinTeam.askReason,
        getCancelKeyboard(session.language)
      );
      break;

    case "team_reason":
      session.teamApplication.reason = text;
      await submitTeamApplication(ctx);
      break;
  }
};

const submitTeamApplication = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  // Generate application ID and timestamps
  const applicationId = generateTicketNumber();
  const timestamp = formatDate(new Date(), session.language);
  const responseTime = getExpectedResponseTime(session.language);
  const businessHours = getBusinessHours(session.language);

  // TODO: Send application to backend
  console.log("Team application submitted:", {
    userId,
    username: ctx.from?.username,
    name: session.teamApplication?.name,
    contact: session.teamApplication?.contact,
    reason: session.teamApplication?.reason,
    applicationId,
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

  // Replace placeholders in success message
  const successMessage = locale.joinTeam.success
    .replace("{applicationId}", applicationId)
    .replace("{timestamp}", timestamp)
    .replace("{responseTime}", responseTime)
    .replace("{businessHours}", businessHours);

  clearSessionInput(userId);
  await ctx.reply(successMessage, getMainMenuKeyboard(session.language));
};

export const handleTeamApplicationCancel = async (ctx: Context) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);

  clearSessionInput(userId);
  await ctx.reply(
    locale.joinTeam.cancelled,
    getMainMenuKeyboard(session.language)
  );
};
