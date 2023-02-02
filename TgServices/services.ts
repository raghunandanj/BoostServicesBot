import { Composer, Keyboard } from "grammy/mod.ts";
import { MyContext } from "../bot.ts";
const composer = new Composer<MyContext>();

composer
  .chatType("private")
  .hears("✅ Telegram Services", async (ctx) => {
    await ctx.reply(`<b>✅ Our Currently Active Telegram Services : </b>`, {
      reply_markup: new Keyboard()
        .text("👁 Post Views").row()
        .text("🤬 Negative Reactions")
        .text("❤️ Positive Reactions").row()
        .text("👤 Members")
        .text("👤 Non-Drop Members").row()
        .text("🤖 Auto Views").row()
        .text("🔙 Back")
        .resized(),
    });
  });
composer
  .callbackQuery("PaytmDeposit", async (ctx) => {
    console.log("Entering")
    await ctx.conversation.enter("paytmDeposit");
  });
composer
  .callbackQuery("UPIDeposit", async (ctx) => {
    await ctx.conversation.enter("upiDeposit");
  });
composer
  .hears("👁 Post Views", async (ctx) => {
    await ctx.conversation.enter("PostViews");
  });
composer
  .hears("🤬 Negative Reactions", async (ctx) => {
    await ctx.conversation.enter("negReactions");
  });
composer
  .hears("❤️ Positive Reactions", async (ctx) => {
    await ctx.conversation.enter("posReactions");
  });
composer
  .hears("👤 Members", async (ctx) => {
    await ctx.conversation.enter("members");
  });
composer
  .hears("👤 Non-Drop Members", async (ctx) => {
    await ctx.conversation.enter("membersNonDrop");
  });
composer
  .hears("🤖 Auto Views", async (ctx) => {
    await ctx.conversation.enter("autoView");
  });

export default composer;
