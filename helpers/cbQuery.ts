import { Composer, InlineKeyboard, Keyboard } from "grammy/mod.ts";
import {
  getUserDetails,
  invitedFromID,
  isValidDeposit,
  newDeposit,
  updateBalance,
  updateDeposit,
} from "../db.ts";
import { MyContext } from "../bot.ts";
import config from "../env.ts";
const myKeyboard = new Keyboard()
  .text("💰 Account")
  .text("👭 Referals").row()
  .text("➕ Deposit")
  .text("💳 Services").row()
  .text("🎁 Bonus").row()
  .resized();
const composer = new Composer<MyContext>();
composer
  .chatType("private")
  .callbackQuery("PaytmDeposit", async (ctx) => {
    console.info("Here");
    await ctx.deleteMessage();
    await ctx.conversation.enter("paytmDeposit");
  });
composer
  .chatType("private")
  .callbackQuery("UPIDeposit", async (ctx) => {
    await ctx.deleteMessage();
    await ctx.conversation.enter("upiDeposit");
  });
composer
  .chatType("private")
  .callbackQuery("mainmenu", async (ctx) => {
    await ctx.deleteMessage();
    await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: new Keyboard()
        .text("💰 Account").row()
        .text("➕ Deposit")
        .text("💳 Services").row()
        .text("🎁 Bonus").row()
        .resized(),
    });
  });
composer
  .chatType("private")
  .callbackQuery("usage-help", async (ctx) => {
    await ctx.editMessageText(
      "<b>Here Is The Description Of Bot Commands\n\n</b><code>💰 Account</code> - <b>Get Your Account Info And Balance</b>\n<code>➕ Deposit</code> - <b>Deposit Money To Your Account</b>\n<code>💳 Services</code> - <b>Get All Active Social Media Boosting Services</b>\n<code>🎁 Bonus</code> - <b>Get Daily Free Points\n\nClick On '📭 Menu' Button To Get All Bot Commands As A Menu</b>",
      {
        reply_markup: new InlineKeyboard()
          .text("<< Back", "cancelUsageHelp")
          .text("📭 Menu", "mainmenu").row(),
      },
    );
  });
composer
  .chatType("private")
  .callbackQuery("cancelUsageHelp", async (ctx) => {
    await ctx.editMessageText(
      "<b>Hey User \\! Welcome To Our Bot\n\nGet Help From The Buttons Below</b>",
      {
        reply_markup: new InlineKeyboard()
          .text("❓ How To Use", "usage-help").row()
          .url("📭 Updates", "https://t.me/BoostServicesUpdates")
          .url("💬 Support", "https://t.me/Getting09"),
      },
    );
  });
composer
  .chatType("private")
  .callbackQuery(/Deposit(.*)/, async (ctx) => {
    const data = ctx.match?.[1].split(" ");
    const tgID = parseInt(data[1]);
    const invitedFrom = await invitedFromID(tgID);
    const toAdd = parseInt(data[2]) * 2000;
    await ctx.deleteMessage();
    await ctx.api.sendMessage(
      tgID,
      `<b>✅ Deposit Of ${toAdd} Points / ${
        data[2]
      }₹ Has Now Been Confirmed and is Added to your balance</b>`,
    );
    await updateBalance(tgID, toAdd);
    await updateBalance(invitedFrom, 0.15 * toAdd); // Adding 15% Referal Deposit Commission
    await updateDeposit(
      tgID,
      `${toAdd} Points On ${new Date().getDate()}`,
    );
    await ctx.api.sendMessage(
      `${config.LOGS_USERNAME}`,
      `<b>✅ New Deposit Confirmed\n\n👤 User : <a href='tg://user?id=${tgID}'>${tgID}</a>\n👉 Amount :</b> <code>${
        parseInt(data[2])
      }₹</code>\n👤 Invited From : <a href='tg://user?id=${invitedFrom}'>${invitedFrom}</a>\n<b>💸 Points Credited :</b> <code>${toAdd} Points</code>\n\n<b>🤖 Keep Using : @${
        (await ctx.api.getMe()).username
      }</b>`,
      {
        parse_mode: "HTML",
      },
    );
    await ctx.api.sendMessage(
      invitedFrom,
      `<b>🎁 Referal Deposit Commission Of ${
        0.15 * toAdd
      } Points Added To Your Account</b>`,
    );
  });

// Paytm & UPI Deposit In TgServices/services.ts

composer
  .chatType("private")
  .callbackQuery(/Address_(.*)/, async (ctx) => {
    const currency = ctx.match?.[1];
    const fromID = ctx.update.callback_query.from.id;
    await ctx.editMessageText(
      "<b>✋ Hold On.......We Are Generating An Deposit Address For You</b>",
    );
    const url =
      `https://crazycamps.in/Coinbase-Deposit/?currency=${currency}&id=${fromID}`;
    const response = (await fetch(
      url,
    )).json();
    await ctx.editMessageText(
      `<b>🏦 To deposit funds, send at least 0.1 USD / 8 INR to the following address:</b>\n\n<code>${
        (await response).address
      }</code>\n\n<i>The amount you deposit will be converted to 'Points' at it current market value. Deposits are not subject to a fee.</i>`,
      {
        reply_markup: new InlineKeyboard()
          .text("◀️ Return", "return"),
      },
    );
  });
composer
  .chatType("private")
  .callbackQuery(/order_(.*)/, async (ctx) => {
    const rate = 2000;
    const orderID = ctx.match?.[1].split("_")[0];
    const amount = ctx.match?.[1].split("_")[1];
    const data = await orderStatus(orderID);
    const isValid = await isValidDeposit(orderID);
    const user = ctx.callbackQuery.from.id;
    const invitedFrom = await invitedFromID(user);
    const toAdd = parseInt(amount) * rate;
    if (data["status"] == "Paid") {
      if (isValid) {
        await ctx.deleteMessage();
        await updateBalance(user, toAdd); // Update User Balance
        await updateBalance(invitedFrom, 0.15 * toAdd); // 15% Referal Commission To Referal By
        await newDeposit(orderID);
        await updateDeposit(
          user,
          `${toAdd} Points On ${new Date().getDate()}`,
        );
        await ctx.reply(
          `<b>✅ Deposit Was Successfull\n\n👉 Points Added : </b><code>${toAdd}</code>`,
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
        await ctx.api.sendMessage(
          config.LOGS_USERNAME,
          `<b>✅ New Deposit Recieved ( UPI )\n\n👤 User : <a href='tg://user?id=${user}'>${user}</a>\n👤 Invited From : <a href='tg://user?id=${invitedFrom}'>${invitedFrom}</a>\n👉 Points Added : </b><code>${
            parseInt(amount) * rate
          }</code>\n<b>🤑 Amount : </b><code>${amount}₹</code>`,
        );
      } else {
        await ctx.reply("<b>❌ Deposit Not Found / Already Redeemed</b>");
      }
    } else {
      await ctx.reply("<b>❌ Deposit Not Found</b>");
    }
  });
composer
  .chatType("private")
  .callbackQuery("Others", async (ctx) => {
    await ctx.reply(
      "<i>⚠️ To Deposit With Paytm OR Any Other Supported Method , Please Contact Our Administrator Using Button Below 👇</i>",
      {
        reply_markup: new InlineKeyboard()
          .url("ADMINISTATOR", "t.me/Getting09"),
      },
    );
  });
composer
  .chatType("private")
  .callbackQuery("depositHistory", async (ctx) => {
    const { lastDeposit } = await getUserDetails(ctx.from.id);
    let text;
    if (lastDeposit === "none") {
      text = `<b>You Do Not Have Any Deposits Yet</b>`;
    } else {
      text = `<b>🕐 Your Last Valid Deposit Was Of ${lastDeposit}</b>`;
    }
    await ctx.editMessageText(text, {
      reply_markup: new InlineKeyboard()
        .text("◀️ Return", "return"),
    });
  });
composer
  .chatType("private")
  .callbackQuery("return", async (ctx) => {
    await ctx.editMessageText(
      "<b>⚠️ Your Deposit Fund Can Only Be Used To Buy Services And Is Not Withdrawable\n💰 Rate : 1₹ / 0.012$ = 2000 Points\n\n</b><i>👇 Choose a method from below to deposit :</i>",
      {
        reply_markup: new InlineKeyboard()
          .text("BTC", "Address_BTC")
          .text("LTC", "Address_LTC")
          .text("ETH", "Address_ETH")
          .text("DOGE", "Address_DOGE")
          .text("BCH", "Address_BCH").row()
          .text("Paytm", "PaytmDeposit")
          .text("UPI", "UPIDeposit").row()
          .text("Other Methods", "Others")
          .text("📥 History", "depositHistory"),
      },
    );
  });

async function orderStatus(orderID: string) {
  const url =
    `https://earnfastpayments.com/accept-payment/gate/status?orderid=${orderID}&secretkey=YV6V6SYTH`;
  const response = await fetch(url, { method: "GET" });
  return await response.json();
}
export default composer;
