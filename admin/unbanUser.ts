import { updateBan } from "../db.ts";
import { MyContext, MyConversation } from "../bot.ts";

export async function unbanUser(conversation: MyConversation, ctx: MyContext) {
  if (!ctx.from) {
    return;
  }
  await ctx.reply("<b>👤 Please Enter User ID To Unban</b>");
  const { msg: { text: userID } } = await conversation.waitFor("message:text");
  await updateBan(parseInt(userID), false);
  return await ctx.reply(
    `<b>👤 User <a href='tg://user?id=${userID}'>${userID}</a> Was Successfully Unbanned</b>`,
  );
}
