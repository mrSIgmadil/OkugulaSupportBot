import { Telegraf } from "telegraf";
import { message } from "telegraf/filters";
import { config } from "./configs/config";
import { getSession } from "./configs/session";
import { getLocale } from "./configs/localization";
import { startCommand } from "./commands/start";
import { handleLanguageMenu, handleLanguageChange } from "./commands/language";
import {
  handleComplaintStart,
  handleComplaintReason,
  handleComplaintCustomReason,
  handleComplaintCancel,
} from "./commands/complaint";
import {
  handleJoinTeamStart,
  handleTeamApplicationInput,
  handleTeamApplicationCancel,
} from "./commands/joinTeam";

const bot = new Telegraf(config.telegramToken);

// Start command
bot.command("start", startCommand);

// Text message handler
bot.on(message("text"), async (ctx) => {
  const userId = ctx.from?.id;
  if (!userId) return;

  const session = getSession(userId);
  const locale = getLocale(session.language);
  const text = ctx.message.text;

  // Handle awaiting input states
  if (session.awaitingInput) {
    // Check for cancel button
    if (text === locale.buttons.cancel) {
      if (session.awaitingInput.startsWith("team_")) {
        await handleTeamApplicationCancel(ctx);
      } else if (session.awaitingInput === "complaint_custom") {
        await handleComplaintCancel(ctx);
      }
      return;
    }

    // Handle team application inputs
    if (session.awaitingInput.startsWith("team_")) {
      await handleTeamApplicationInput(ctx, text);
      return;
    }

    // Handle custom complaint reason
    if (session.awaitingInput === "complaint_custom") {
      await handleComplaintCustomReason(ctx, text);
      return;
    }
  }

  // Handle main menu buttons
  if (text === locale.mainMenu.changeLanguage) {
    await handleLanguageMenu(ctx);
    return;
  }

  if (text === locale.mainMenu.fileComplaint) {
    await handleComplaintStart(ctx);
    return;
  }

  if (text === locale.mainMenu.joinTeam) {
    await handleJoinTeamStart(ctx);
    return;
  }

  // Handle language selection
  if (text === locale.languageMenu.russian) {
    await handleLanguageChange(ctx, "russian");
    return;
  }

  if (text === locale.languageMenu.english) {
    await handleLanguageChange(ctx, "english");
    return;
  }

  if (text === locale.languageMenu.kyrgyz) {
    await handleLanguageChange(ctx, "kyrgyz");
    return;
  }

  // Handle back button from language menu
  if (text === locale.buttons.back) {
    await startCommand(ctx);
    return;
  }

  // Handle complaint reasons
  const complaintReasons = [
    locale.complaint.reasons.service,
    locale.complaint.reasons.quality,
    locale.complaint.reasons.delivery,
    locale.complaint.reasons.other,
  ];

  if (complaintReasons.includes(text)) {
    await handleComplaintReason(ctx, text);
    return;
  }

  // Default: show menu
  await startCommand(ctx);
});

// Error handling
bot.catch((err, ctx) => {
  console.error("Bot error:", err);
  const userId = ctx.from?.id;
  if (userId) {
    const session = getSession(userId);
    const locale = getLocale(session.language);
    ctx.reply(locale.errors.general).catch(console.error);
  }
});

// Start bot
const startBot = async () => {
  try {
    console.log("Starting Okugula AI Bot...");
    console.log("Connecting to Telegram API...");

    // Get bot info first
    const botInfo = await bot.telegram.getMe();
    console.log("✅ Connected! Bot username:", botInfo.username);
    console.log("Starting polling...");

    // Launch bot with polling
    bot.launch({
      dropPendingUpdates: true,
    });

    console.log("✅ Bot is running and listening for messages!");
    console.log(
      "You can now test the bot at: https://t.me/" + botInfo.username
    );

    // Enable graceful stop
    process.once("SIGINT", () => bot.stop("SIGINT"));
    process.once("SIGTERM", () => bot.stop("SIGTERM"));
  } catch (error) {
    console.error("❌ Failed to start bot:", error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    process.exit(1);
  }
};

startBot();
