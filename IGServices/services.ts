import { Composer, Keyboard } from "grammy/mod.ts";
import { MyContext } from "../bot.ts";
const composer = new Composer<MyContext>();

composer
  .chatType("private")
  .hears("📸 Instagram Services", async (ctx) => {
    await ctx.reply(`<b>✅ Our Currently Active Instagram Services : </b>`, {
      reply_markup: new Keyboard()
        .text("👁 Views")
        .text("👤 Followers").row()
        .text("❤️ Likes")
        .text("🔙 Back")
        .resized()
    });
  });

composer
  .hears("👁 Views",async(ctx) => {
    await ctx.conversation.enter("instagramViews")
  })
composer
  .hears("👤 Followers",async(ctx) => {
    await ctx.conversation.enter("instagramFollowers")
  })
composer
  .hears("❤️ Likes",async(ctx) => {
    await ctx.conversation.enter("instagramLikes")
  })
export default composer;