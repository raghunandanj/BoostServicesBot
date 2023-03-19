import { Composer, InlineKeyboard } from "grammy/mod.ts";
import { MyContext } from "types";
import { newUser } from "../database/users.ts";

const composer = new Composer<MyContext>();

composer
  .chatType("private")
  .hears(/^\/start (.+[a-zA-Z1-9]$)/, async (ctx) => {
    await ctx.reply(
      "*Hey User \\! Welcome To Our Bot\n\nGet Help From The Buttons Below*",
      {
        parse_mode: "MarkdownV2",
        reply_markup: new InlineKeyboard()
          .text("❓ How To Use", "usage-help").row()
          .url("📭 Updates", "https://t.me/BoostServicesUpdates")
          .url("💬 Support", "https://t.me/Getting09"),
      },
    );
    const isNew = await newUser(ctx.from.id, parseInt(ctx.match?.[1]));
    if(!isNew) return
    await ctx.api.sendMessage(
      ctx.match?.[1],
      `<b>✅ New Referal On Your Invite Link\n\n🎉 Ask Them To Deposit And Recieve Referal Commission From Our Side</b>`,
    );
  });
composer
  .chatType("private")
  .command("start", async (ctx) => {
    await ctx.reply(
      "*Hey User \\! Welcome To Our Bot\n\nGet Help From The Buttons Below*",
      {
        parse_mode: "MarkdownV2",
        reply_markup: new InlineKeyboard()
          .text("❓ How To Use", "usage-help").row()
          .url("📭 Updates", "https://t.me/BoostServicesUpdates")
          .url("💬 Support", "https://t.me/Getting09"),
      },
    );
    await newUser(ctx.from.id, 1117956586);
  });

export default composer;
