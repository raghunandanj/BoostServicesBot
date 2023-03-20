import { Composer, InlineKeyboard } from "grammy/mod.ts";
import { countUsers } from "../database/users.ts";
import { MyContext } from "types";
const composer = new Composer<MyContext>();
export default composer;
const admin = composer.on("msg:text")
  .chatType("private")
  .filter(
    (ctx) => ctx.from?.id === 1117956586,
  );
admin
  .command("admin", async (ctx) => {
    await ctx.reply(
      "<b>👋 Hey Admin ! Welcome To The Bot\n\n👇 Choose A Command For Me</b>",
      {
        reply_markup: new InlineKeyboard()
          .text("💰 Add User Balance", "admin_addBalance").row()
          .text("🤕 Ban User", "admin_banUser")
          .text("😄 Unban User", "admin_unbanUser").row()
          .text("📊 Total Users", "totalUsers")
          .text("🎙 Broadcast", "broadcast").row(),
      },
    );
  });
composer
  .chatType("private")
  .callbackQuery(/admin_(.*)/, async (ctx) => {
    await ctx.conversation.enter(ctx.match?.[1]);
  });
composer
  .chatType("private")
  .callbackQuery("totalUsers", async (ctx) => {
    const count = await countUsers();
    await ctx.editMessageText(`<b>📊 Total Users In Bot : ${count} Users</b>`);
  });
