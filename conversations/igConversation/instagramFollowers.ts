import { Keyboard } from "grammy/mod.ts";
import { getUserDetails, updateBalance } from "../../db.ts";
import { MyContext, MyConversation } from "../../bot.ts";
import { isNumber, orderService } from "../../Api/mod.ts";
import config from "../../env.ts";
const myKeyboard = new Keyboard()
  .text("💰 Account")
  .text("👭 Referals").row()
  .text("➕ Deposit")
  .text("💳 Services").row()
  .text("🎁 Bonus").row()
  .resized();
export async function instagramFollowers(
  conversation: MyConversation,
  ctx: MyContext,
) {
  if (!ctx.from) {
    return;
  }
  const { balance } = await getUserDetails(ctx.from.id);
  let num = 0;
  const rate = 120;
  while (num < 10 || num > 10000) {
    await ctx.reply(
      "*👤 Enter Number Of Followers Required Between* `10` *And* `10000`:\n\n*💰 Your Credits :* `" +
        String(balance) + " Points`\n*🔐 One Follower Costs " + String(rate) +
        " Points*",
      {
        parse_mode: "MarkdownV2",
        reply_markup: new Keyboard().text("🔙 Back").resized(),
      },
    );
    const { msg: { text } } = await conversation.waitFor("message:text");
    if (text == "🔙 Back") {
      return await ctx.reply("<b>📭 Main Menu</b>", {
        reply_markup: myKeyboard,
      });
    } else if (!isNumber(text)) {
      continue;
    } else {
      num = Number(text);
    }
  }
  if (num * rate > balance) {
    return await ctx.reply(
      "<b>🛑 Insufficient Balance - Please Deposit And Try Again</b>",
      {
        reply_markup: myKeyboard,
      },
    );
  }
  await ctx.reply(
    "<b>📨 Enter Valid Instagram Profile URL (https://instagram.com/) To Boost Followers : \n\n⚠️ Must Have A Public Account</b>",
  );
  const { msg: { text: url } } = await conversation.waitFor("message:text");
  if (url == "🔙 Back") {
    return await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: myKeyboard,
    });
  } else if(!(url.includes("instagram.com"))){
    return await ctx.reply("<i>❌ Invalid Instagram URL</i>", {
      reply_markup: myKeyboard,
    });
  } else {
    await ctx.reply(
      `<b>❓ Are You Sure To Confirm Your Order ?\n\n👤 Followers Ordered : </b><code>${num} Followers</code><b>\n📨 Profile Link : ${url}\n💲 Cost : ${
        num * rate
      } Points</b>`,
      {
        disable_web_page_preview: true,
        reply_markup: new Keyboard()
          .text("✅ Confirm")
          .text("❌ Cancel").row()
          .resized(),
      },
    );
  }
  const { msg: { text: confirmation } } = await conversation.waitFor(
    "message:text",
  );
  if (confirmation == "✅ Confirm") {
    const response = await orderService({
      service: 1422,
      link: url,
      quantity: num,
    });
    if (response.order != undefined) {
      await updateBalance(ctx.from.id, -(num * rate));
      await ctx.reply(
        `<b>✅ Order Confirmed\n\n🔎 Order ID : </b><code>${response.order}</code>`,
        {
          reply_markup: myKeyboard,
        },
      );
      return await ctx.api.sendMessage(
        `${config.LOGS_USERNAME}`,
        `<b>✅ New Order Received\n\n👤 User : <a href='tg://user?id=${ctx.from.id}'>${ctx.from.id}</a>\n🔐 Type : </b><code>👤 Followers (Instagram)</code>\n<b>👉 Quantity :</b> <code>${num}</code>\n<b>💸 Rate :</b> <code>${rate} Points / Follower</code>\n<b>💲 Cost :</b> <code>${
          num * rate
        } Points</code>\n\n<b>🤖 Keep Using : @${
          (await ctx.api.getMe()).username
        }</b>`,
        {
          parse_mode: "HTML",
        },
      );
    } else {
      return await ctx.reply(
        "<b>😢 Sorry ! - There Was An Error With Our Followers Services\n\n🛑 Please Report To - <a href='tg://user?id=1117956586'>SUPPORT</a></b>",
        {
          reply_markup: myKeyboard,
        },
      );
    }
  } else {
    return await ctx.reply("<b>❌Order Cancelled</b>", {
      reply_markup: myKeyboard,
    });
  }
}
