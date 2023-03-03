import config from "./env.ts";
import { Bot, Context, GrammyError, HttpError, session } from "grammy/mod.ts";
import {
  autoView,
  members,
  membersNonDrop,
  negReactions,
  posReactions,
  PostViews,
} from "./conversations/tgConversation/mod.ts";
import { paytmDeposit , upiDeposit } from "./conversations/depositConversation/mod.ts";
import { addBalance, admin, banUser, unbanUser } from "./admin/mod.ts";
import {
  instagramFollowers,
  instagramLikes,
  instagramViews,
} from "./conversations/igConversation/mod.ts";
import helpers from "./helpers/mod.ts";
import channelPosts from "./helpers/channelPost.ts"
import banHandler from "./helpers/isBan.ts";
import tgServices from "./TgServices/services.ts";
import igServices from "./IGServices/services.ts";
import { hydrate, HydrateFlavor } from "hydrate";
import { parseMode, type ParseModeFlavor } from "parse-mode";
import {
  type Conversation,
  type ConversationFlavor,
  conversations,
  createConversation,
} from "conversations";
export type MyContext = ParseModeFlavor<
  HydrateFlavor<
    Context & ConversationFlavor
  >
>;
export type MyConversation = Conversation<MyContext>;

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
bot.use(channelPosts)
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
