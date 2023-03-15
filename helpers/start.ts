import { Composer, InlineKeyboard } from "grammy/mod.ts";
import { MyContext } from "../bot.ts";
import { newUser } from "../db.ts";

const composer = new Composer<MyContext>();
import { Composer, InlineKeyboard } from "grammy/mod.ts";
import { MyContext } from "../bot.ts";
import { newUser } from "../db.ts";

const composer = new Composer<MyContext>();

composer
  .chatType("private")
  .hears(/^\/start (.+[a-zA-Z1-9]$)/,async(ctx) => {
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
    await newUser(ctx.from.id,parseInt(ctx.match?.[1]));
  })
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
    await newUser(ctx.from.id,1117956586);
  });

export default composer;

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
    await newUser(ctx.from.id);
  });

export default composer;
