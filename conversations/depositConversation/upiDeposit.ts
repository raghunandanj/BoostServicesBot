import { InlineKeyboard, Keyboard } from "grammy/mod.ts";
import { MyContext, MyConversation } from "../../bot.ts";
import { isNumber } from "../../Api/mod.ts";
const myKeyboard = new Keyboard()
  .text("💰 Account")
  .text("👭 Referals").row()
  .text("➕ Deposit")
  .text("💳 Services").row()
  .text("🎁 Bonus").row()
  .resized();
export async function upiDeposit(
  conversation: MyConversation, ctx: MyContext
) {
  if (!ctx.from) return;
  let email = "";
  let number = "";
  let amount: number;
  await ctx.reply("<b>📩 Enter Your Email : </b>", {
    reply_markup: new Keyboard().text("🔙 Back").resized(),
  });
  const { message: { text } } = await conversation.waitFor("message:text");
  if (text == "🔙 Back") {
    return await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: myKeyboard,
    });
  } else if (!(new RegExp(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g).test(text))) {
    return await ctx.reply("<i>❌ Invalid Email</i>", {
      reply_markup: myKeyboard,
    });
  } else {
    email = text;
  }
  await ctx.reply("<b>📞 Enter Your Mobile Number : </b>", {
    reply_markup: new Keyboard().text("🔙 Back").resized(),
  });
  const { message: { text: num } } = await conversation.waitFor("message:text");
  if (text == "🔙 Back") {
    return await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: myKeyboard,
    });
  } else if (!(new RegExp(/^[6-9]\d{9}$/g).test(num))) {
    return await ctx.reply("<i>❌ Invalid Mobile Number</i>", {
      reply_markup: myKeyboard,
    });
  } else {
    number = num;
  }
  await ctx.reply(
    "<b>💸 Enter Amount You Want To Deposit : </b>\n\n<i>⚠️ Note : Amount Must Be Greator Than 8₹</i>",
    {
      reply_markup: new Keyboard().text("🔙 Back").resized(),
    },
  );
  const { message: { text: amo } } = await conversation.waitFor("message:text");
  if (text == "🔙 Back") {
    return await ctx.reply("<b>📭 Main Menu</b>", {
      reply_markup: myKeyboard,
    });
  } else if(! isNumber(amo)){
    return await ctx.reply("<i>❌ Only Numeric Values Allowed</i>", {
        reply_markup: myKeyboard,
      });
  } else if (parseInt(amo) < 8) {
    return await ctx.reply("<i>❌ Amount Must Be Greator Than 8₹</i>", {
      reply_markup: myKeyboard,
    });
  } else {
    amount = parseInt(amo);
  }
  const newAmount = amount + parseFloat(`${(0.05 * amount)}`)
  const order = `BOOST${rand(100,10000) + rand(100,10000)}`
  return await ctx.reply("<b>✅ Your Payment Link Has Been Generated - Click The Button Below To Pay</b>\n\n<i>⚠️ Note : There Is A 5% Tax On Our UPI Deposit & Any Less Amount Paid Is Rejected</i>",{
    reply_markup : new InlineKeyboard()
    .url("Pay Now",`https://crazycamps.in/UPI/?amount=${newAmount}&email=${email}&number=${number}&orderID=${order}`)
    .text("✅ Check Order Status",`order_${order}_${amount}`)
  })
}

function rand(min : number , max : number) { // min and max included 
    return Math.floor(Math.random() * (max - min + 1) + min)
  }
