import { updateBan } from "../database/users.ts";
import { MyContext, MyConversation } from "types";

export async function banUser(conversation: MyConversation, ctx: MyContext) {
  if (!ctx.from) {
    return;
  }
  await ctx.reply("<b>👤 Please Enter User ID To Ban</b>");
  const { msg: { text: userID } } = await conversation.waitFor("message:text");
  await updateBan(parseInt(userID), true);
  return await ctx.reply(
    `<b>👤 User <a href='tg://user?id=${userID}'>${userID}</a> Was Successfully Banned</b>`,
  );
}
