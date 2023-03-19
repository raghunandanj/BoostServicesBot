import { InputFile, Keyboard } from "grammy/mod.ts";
import { invitedFromID , updateBalance , updateDeposit } from "../../database/users.ts";
import { isValidDeposit, newDeposit } from "../../database/deposits.ts";
import { MyContext, MyConversation } from "types";
import { isNumber } from "../../Api/mod.ts";
import config from "env";
const myKeyboard = new Keyboard()
  .text("💰 Account")
  .text("👭 Referals").row()
  .text("➕ Deposit")
  .text("💳 Services").row()
  .text("🎁 Bonus").row()
  .resized();
export async function paytmDeposit(
  conversation: MyConversation, ctx: MyContext
) {
  if (!ctx.from) return;
  console.info("Entered")
  const rate = 2000; // 1 Rupees = 2000 Coins
  await ctx.replyWithPhoto(new InputFile({ url : "https://crazycamps.in/orderStatus/myQR.jpg"}), {
    caption:
      "<b>⌛️ Pay Your Amount To The Above QR Code And Submit The Order ID Below\n\n</b><i>⚠️ Note : Amount Less Than 8₹ Will Be Ignored</i>",
    reply_markup: new Keyboard()
      .text("🔙 Back").resized(),
  });
  const { message: { text , from} } = await conversation.waitFor("message:text");
  if (text == "🔙 Back") {
    return await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: myKeyboard,
    });
  } else if (!isNumber(text)) {
    return await ctx.reply("<i>❌ Order ID Is Always A Number</i>", {
      reply_markup: myKeyboard,
    });
  } else {
    const json = await getOrder(text);
    if (json["STATUS"] == "TXN_FAILURE") {
      return await ctx.reply("<i>❌ Invalid Order ID</i>", {
        reply_markup: myKeyboard,
      });
    } else if (parseInt(json["TXNAMOUNT"]) < 8) {
      return await ctx.reply(
        "<i>❌ Deposit Amount Was Too Few To Be Added To Balance</i>",
        {
          reply_markup: myKeyboard,
        },
      );
    } else if(!await isValidDeposit(text)){
      return await ctx.reply("<i>❌ Invalid / Already Used Order ID</i>", {
        reply_markup: myKeyboard,
      });
    } else {
      const invitedFrom = await invitedFromID(from.id)
      const toAdd = json["TXNAMOUNT"] * rate
      await newDeposit(text)
      await updateBalance(from.id, toAdd );
      await updateBalance(invitedFrom, toAdd * 0.15); // 15% Referal Commission
      await updateDeposit(from.id,`${json["TXNAMOUNT"] * rate} Points On ${new Date().getDate()}`)
      await ctx.reply(
        `<b>✅ Your Deposit Was Success\n\n👉 Amount : </b><code>${
          json["TXNAMOUNT"]
        }₹</code>\n<b>👉 Balance Added : </b><code>${
          json["TXNAMOUNT"] * rate
        } Points</code>`,
        {
          reply_markup: myKeyboard,
        },
      );
      await ctx.api.sendMessage(
        invitedFrom,
        `<b>🎁 Referal Deposit Commission Of ${
          0.15 * toAdd
        } Points Added To Your Account</b>`,
      );
      return await ctx.api.sendMessage(config.LOGS_USERNAME,`<b>✅ New Deposit Recieved ( Paytm )\n\n👤 User : <a href='tg://user?id=${from.id}'>${from.id}</a>\n👤 Invited From : <a href='tg://user?id=${invitedFrom}'>${invitedFrom}</a>\n👉 Points Added : </b><code>${
        parseInt(json["TXNAMOUNT"]) * rate
      }</code>\n<b>🤑 Amount : </b><code>${json["TXNAMOUNT"]}₹</code>`)
    }
  }
}

async function getOrder(orderID: string) {
  const url =
    `https://crazycamps.in/orderStatus/checkTranStatOfId.php?MID=GJmooe49733516513785&OID=${orderID}`;
  const response = await fetch(url, { method: "GET" });
  return await response.json();
}
