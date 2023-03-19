import { InlineKeyboard } from "grammy/mod.ts";
import { getUserDetails } from "../database/users.ts";
import { MyContext } from "types";

// deno-lint-ignore ban-types
const banHandler = async (ctx: MyContext, next: Function) => {
  if (!ctx.from) {
    return;
  }
  const data = await getUserDetails(ctx.from.id);
  if (data != null && data.ban == true && ctx.from.id != 1117956586) {
    return await ctx.reply(
      "<b>⚠️ You Have Been Banned Due To Miscellaneous Activites\n\n👇 Please Feel Free To Contact Administrator</b>",
      {
        reply_markup: new InlineKeyboard()
          .url("ADMINISTRATOR", "t.me/Getting09"),
      },
    );
  } else await next();
};

export default banHandler;