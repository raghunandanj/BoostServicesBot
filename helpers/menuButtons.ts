import { Composer, InlineKeyboard, Keyboard } from "grammy/mod.ts";
import { MyContext } from "types";
import {
  canClaimBonus,
  getUserDetails,
  updateBalance,
} from "../database/users.ts";
const composer = new Composer<MyContext>();
const myKeyboard = new Keyboard()
  .text("💰 Account")
  .text("👭 Referals").row()
  .text("➕ Deposit")
  .text("💳 Services").row()
  .text("🎁 Bonus").row()
  .resized();
composer
  .chatType("private")
  .hears("💰 Account", async (ctx) => {
    const { balance } = await getUserDetails(ctx.from.id);
    await ctx.reply(
      `<b>🔐 Here Is Your Account Data : \n\n🙇‍♂️ Account ID :</b> <code>${ctx.from.id}</code>\n\n<b>💰 Your Credits :</b> <code>${balance} Points</code>\n\n<b>❓ Not Enough - Deposit And Get More Points & Bonuses Too</b>`,
      {
        reply_markup: myKeyboard,
      },
    );
  });
composer
  .chatType("private")
  .hears("🎁 Bonus", async (ctx) => {
    const canClaim = await canClaimBonus(ctx.from.id);
    if (!canClaim) {
      await ctx.reply(
        `<b>😢 You Have Already Claimed Bonus In Last 24 Hours - Check Again Later</b>`,
        {
          reply_markup: myKeyboard,
        },
      );
    } else {
      await updateBalance(ctx.from.id, 20);

      await ctx.reply(
        `<b>🎁 Congratulations - 20 Points Credited To Your Account</b>`,
        {
          reply_markup: myKeyboard,
        },
      );
    }
  });
composer
  .chatType("private")
  .hears("💳 Services", async (ctx) => {
    await ctx.reply(`<b>🤖 Our Currently Active Services : </b>`, {
      reply_markup: new Keyboard()
        .text("✅ Telegram Services")
        .text("📸 Instagram Services").row()
        .text("🔙 Back")
        .resized(),
    });
  });
composer
  .chatType("private")
  .hears("➕ Deposit", async (ctx) => {
    await ctx.reply(
      "<b>⚠️ Your Deposit Fund Can Only Be Used To Buy Services And Is Not Withdrawable\n💰 Rate : 1₹ / 0.012$ = 2000 Points</b>\n\n<i>👇 Choose a method from below to deposit :</i>",
      {
        reply_markup: new InlineKeyboard()
          .text("BTC", "Address_BTC")
          .text("LTC", "Address_LTC")
          .text("ETH", "Address_ETH")
          .text("DOGE", "Address_DOGE")
          .text("BCH", "Address_BCH").row()
          .text("Paytm", "PaytmDeposit")
          .text("UPI", "UPIDeposit").row()
          .text("Other Methods", "Others")
          .text("📥 History", "depositHistory"),
      },
    );
  });
composer
  .chatType("private")
  .hears("👭 Referals", async (ctx) => {
    await ctx.reply(
      `<b>🔏 Your Invite Link : https://t.me/${
        (await ctx.api.getMe()).username
      }?start=${ctx.from.id}</b>\n\n<i>🥳 You Will Recieve 15% Commission Of Your Referal Deposits Directly In Your Account ✅</i>`,
    );
  });
composer
  .chatType("private")
  .hears("🔙 Back", async (ctx) => {
    await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: myKeyboard,
    });
  });
export default composer;
