import { Keyboard } from "grammy/mod.ts";
import { getUserDetails, updateBalance } from "../../database/users.ts";
import { addAutoViewChannel, autoViewDetails } from "../../database/autoView.ts"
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
const speedKeyboard = new Keyboard()
  .text("🐌 Slow")
  .text("⚡️ Fast").row()
  .text("❌ Cancel")
  .resized();
export async function autoView(conversation: MyConversation, ctx: MyContext) {
  if (!ctx.from) return;
  const { balance } = await getUserDetails(ctx.from.id);
  let postCount = 0;
  let hasForwarded = false;
  let channelID = 0;
  let channelUsername: string | undefined;
  let viewCount = 0;
  const costPerView = 2;
  await ctx.reply(
    "<b>⛔️ Enter Number Of Future Post You Want Automatic Views On :</b>",
    {
      reply_markup: new Keyboard().text("🔙 Back").resized(),
    },
  );
  while (postCount <= 0) {
    const { msg: { text } } = await conversation.waitFor("msg:text");
    if (text == "🔙 Back") {
      return await ctx.reply("<b>📭 Main Menu</b>", {
        reply_markup: myKeyboard,
      });
    } else if (!isNumber(text)) {
      await ctx.reply("❌ Only Numbers Allowed");
      continue;
    } else {
      postCount = parseInt(text);
    }
  }
  while (hasForwarded === false) {
    await ctx.reply(
      `<b>✅ Forward Any Post From The Public Channel You Want Auto Views On For Upcoming ${postCount} Posts</b>\n\n<i>⚠️ Note : You Must Add This Bot Add Admin In Your Channel For Automatic Views Service</i>`,
      {
        reply_markup: new Keyboard().text("🔙 Back").resized(),
      },
    );
    const { msg } = await conversation.waitFor("msg");
    if (msg.text === "🔙 Back") {
      return await ctx.reply("<b>📭 Main Menu</b>", {
        reply_markup: myKeyboard,
      });
    } else if (!msg.forward_from_chat) {
      await ctx.reply(
        "<i>⚠️ Only Forwards From A Channel Are Allowed\n🙅‍♂️ Forward Again</i>",
      );
      continue;
    } else if (!("username" in msg.forward_from_chat)) {
      await ctx.reply(
        "<i>⚠️ Only Forwards From A Public Channel Are Allowed\n🙅‍♂️ Forward Again</i>",
      );
      continue;
    } else {
      channelID = msg.forward_from_chat.id;
      channelUsername = msg.forward_from_chat.username;
      const data = await autoViewDetails(channelID)
      if(data !== null){
        return await ctx.reply("<b>❌ An Order Is Already Running On This Channel And Hence Can't Be Added Again</b>\n\n<i>⚠️  To Edit Previous Order Contact <a href='tg://user?id=1117956586'>Administrator</a></i>", {
            reply_markup: myKeyboard,
          });
      }
      const res = await getPermissions(ctx, channelID, ctx.from.id);
      if (res === null) {
        await ctx.reply(
          "<b>⛔️ Either I am Not An Admin In The Chat Or You Are Not\nAdd Me As Admin And Try Again</b>",
        );
        continue;
      } else {
        hasForwarded = true;
      }
    }
  }
  while (viewCount < 150 || viewCount > 500000) {
    await ctx.reply(
        "<b>👁 Enter Number Of Views Between ( 150 & 500000 ) You Want On Each Post : \n\n💰 1 View = 2 Points</b>",
        {
          reply_markup: new Keyboard().text("🔙 Back").resized(),
        },
      );
    const { msg: { text } } = await conversation.waitFor("msg:text");
    if (text === "🔙 Back") {
      return await ctx.reply("<b>📭 Main Menu</b>", {
        reply_markup: myKeyboard,
      });
    } else if (!isNumber(text)) {
      await ctx.reply("❌ Only Numbers Allowed");
      continue;
    } else if (balance < (postCount * parseInt(text) * costPerView)) {
      return await ctx.reply("<b>❌ Insufficient Balance</b>", {
        reply_markup: myKeyboard,
      });
    } else {
      viewCount = parseInt(text);
    }
  }
  await ctx.reply(
    `<b>✅ Following is The Information About Your Order\n\n👤 Channel ID : </b><code>${channelID}</code>\n\n<b>📝 Number Of Posts : </b><code>${postCount} Posts</code>\n\n<b>👁 Views Per Post : </b><code>${viewCount} Views</code>\n<b>💰 Total Cost : </b><code>${
      viewCount * costPerView * postCount
    } Points</code>\n\n<i>⚠️ Choose A Speed Of Views On Posts From Below To Confirm ( To Cancel the order , click on "❌ Cancel")</i>`,
    {
      reply_markup: speedKeyboard,
    },
  );
  let userText = "";
  while (!(["❌ Cancel", "🐌 Slow", "⚡️ Fast"].includes(userText))) {
    const { msg: { text } } = await conversation.waitFor("msg:text");
    userText = text;
    if (userText === "❌ Cancel") {
      return await ctx.reply("<b>📭 Main Menu</b>", {
        reply_markup: myKeyboard,
      });
    } else if (userText === "🐌 Slow") {
      await ctx.api.sendMessage(
        config.LOGS_USERNAME,
        `<b>✅ New Order Received\n\n👤 User : <a href='tg://user?id=${ctx.from.id}'>${ctx.from.id}</a>\n📑 Channel Username : @${channelUsername}\n🔐 Type : </b><code>🤖 Auto Views</code>\n<b>👉 Total Posts :</b> <code>${postCount} Posts</code>\n<b>👉 Views Per Post :</b> <code>${viewCount} Views</code>\n<b>💸 Rate :</b> <code>${costPerView} Points / View</code>\n<b>✈️ Speed :</b> <code>Slow</code>\n<b>💲 Cost :</b> <code>${
          viewCount * costPerView * postCount
        } Points</code>\n\n<b>🤖 Keep Using : @${
          (await ctx.api.getMe()).username
        }</b>`,
        {
          parse_mode: "HTML",
        },
      );
      await addAutoViewChannel(
        channelID,
        channelUsername,
        postCount,
        viewCount,
        "slow",
      );
      await updateBalance(ctx.from.id, -(viewCount * postCount * costPerView));
      return await ctx.reply("<b>✅ Order Submitted</b>", {
        reply_markup: myKeyboard,
      });
    } else if (userText === "⚡️ Fast") {
      await ctx.api.sendMessage(
        config.LOGS_USERNAME,
        `<b>✅ New Order Received\n\n👤 User : <a href='tg://user?id=${ctx.from.id}'>${ctx.from.id}</a>\n📑 Channel Username : @${channelUsername}\n🔐 Type : </b><code>🤖 Auto Views</code>\n<b>👉 Total Posts :</b> <code>${postCount} Posts</code>\n<b>👉 Views Per Post :</b> <code>${viewCount} Views</code>\n<b>💸 Rate :</b> <code>${costPerView} Points / View</code>\n<b>✈️ Speed :</b> <code>Fast</code>\n<b>💲 Cost :</b> <code>${
          viewCount * costPerView * postCount
        } Points</code>\n\n<b>🤖 Keep Using : @${
          (await ctx.api.getMe()).username
        }</b>`,
        {
          parse_mode: "HTML",
        },
      );
      await addAutoViewChannel(
        channelID,
        channelUsername,
        postCount,
        viewCount,
        "fast",
      );
      await updateBalance(ctx.from.id, -(viewCount * postCount * costPerView));
      return await ctx.reply("<b>✅ Order Submitted</b>", {
        reply_markup: myKeyboard,
      });
    } else {
      await ctx.reply("<i>❌ Unrecognized Command - Try Again</i>");
      continue;
    }
  }
}

export async function getPermissions(
  ctx: MyContext,
  chat: number,
  user: number,
) {
  try {
    const stats = await ctx.api.getChatMember(chat, user);
    if (stats.status === "administrator" || stats.status === "creator") {
      return true;
    } else return false;
  } catch (error) {
    if (error.error_code === 400) return null;
    console.error(error);
    return null;
  }
}
