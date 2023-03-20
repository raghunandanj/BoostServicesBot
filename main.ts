import config from "./env.ts";
import { Bot, GrammyError, HttpError, session , webhookCallback} from "grammy/mod.ts";
import { run } from "grammy_runner"
import { serve } from "server";
import { MyContext } from "types";
import {
  autoView,
  members,
  membersNonDrop,
  negReactions,
  posReactions,
  PostViews,
} from "./conversations/tgConversation/mod.ts";
import {
  paytmDeposit,
  upiDeposit,
} from "./conversations/depositConversation/mod.ts";
import { addBalance, admin, banUser, unbanUser } from "./admin/mod.ts";
import {
  instagramFollowers,
  instagramLikes,
  instagramViews,
} from "./conversations/igConversation/mod.ts";
import helpers from "./helpers/mod.ts";
import channelPosts from "./helpers/channelPost.ts";
// import banHandler from "./helpers/isBan.ts";
import tgServices from "./services/TgServices/services.ts";
import igServices from "./services/IGServices/services.ts";
import { hydrate } from "hydrate";
import { parseMode } from "parse-mode";
import { conversations, createConversation } from "conversations";

const bot = new Bot<MyContext>(config.BOT_TOKEN);
await bot.init();
const cnvs = [
  autoView,
  PostViews,
  negReactions,
  posReactions,
  members,
  membersNonDrop,
  addBalance,
  banUser,
  unbanUser,
  instagramViews,
  instagramFollowers,
  instagramLikes,
  paytmDeposit,
  upiDeposit,
];
bot.use(
  session({
    initial: () => ({}),
  }),
);
bot.use(conversations());
bot.use(...cnvs.map((c) => createConversation(c)));
bot.use(hydrate());
bot.api.config.use(parseMode("HTML"));
bot.use(channelPosts);
//bot.use(banHandler);
bot.use(helpers);
bot.use(tgServices);
bot.use(igServices);
bot.use(admin);

bot.catch((err) => {
  const ctx = err.ctx;
  console.error(`Error while handling update ${ctx.update.update_id}:`);
  const e = err.error;
  if (e instanceof GrammyError) {
    console.error("Error in request: ", e.description);
  } else if (e instanceof HttpError) {
    console.error("Telegram Error :  ", e);
  } else {
    console.error("Unknown Error :", e);
  }
});
console.info(`@${bot.botInfo.username} Has Started`);
if (Deno.args[0] == "--polling") {
  console.info(`Started as @${bot.botInfo.username} on long polling.`);
  const runner = run(bot, undefined)
  const stopRunner = () => runner.isRunning() && runner.stop();
  Deno.addSignalListener("SIGINT", stopRunner);
  Deno.addSignalListener(
    Deno.build.os != "windows" ? "SIGTERM" : "SIGINT",
    () => stopRunner,
  );
} else {
  console.info(`Started as @${bot.botInfo.username} on webhooks.`);

  const handleUpdate = webhookCallback(bot, "std/http");
  serve(async (req) => {
    if (req.method === "POST") {
      const url = new URL(req.url);
      if (url.pathname.slice(1) === bot.token) {
        try {
          return await handleUpdate(req);
        } catch (err) {
          console.error(err);
        }
      }
    }
    return new Response("");
  });
}

export default bot;