import config from "./env.ts";
import { Bot, GrammyError, HttpError, session } from "grammy/mod.ts";
import { MyContext } from "./core/types.ts";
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

export const bot = new Bot<MyContext>(config.BOT_TOKEN);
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
await bot.init();
console.info(`@${bot.botInfo.username} Has Started`);
