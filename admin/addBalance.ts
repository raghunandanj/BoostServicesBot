import { getUserDetails, updateBalance, updateDeposit } from "../database/users.ts";
import { MyContext, MyConversation } from "types";

export async function addBalance(conversation: MyConversation, ctx: MyContext) {
  if (!ctx.from) {
    return;
  }
  await ctx.reply("<b>👤 Please Enter User ID To Add Balance - It Will Be Added As Deposit</b>")
  const { msg : { text : userID }} = await conversation.waitFor("message:text")
  const { balance } = await getUserDetails(parseInt(userID));
  await ctx.reply("<b>💲 Enter Amount Of Points To Add To User Balance</b>")
  const { msg : { text : toAdd }} = await conversation.waitFor("message:text")
  await ctx.reply("<b>ℹ️ Enter Deposit Description For User</b>")
  const { msg : { text : description }} = await conversation.waitFor("message:text")
  await updateBalance(parseInt(userID),parseInt(toAdd))
  await updateDeposit(parseInt(userID),description)
  return await ctx.reply(`<b>💰 State Of Points For <a href='tg://user?id=${userID}'>${userID}</a> Changed Successfully From </b><code>${balance} Points</code> <b>to</b> <code>${balance+parseInt(toAdd)} Points</code>`)
}