import { Composer } from "grammy/mod.ts";
import { orderService } from "../Api/mod.ts";
import { autoViewDetails, deductPostCount, removeAutoView } from "../db.ts";

const composer = new Composer();

composer
  .on("channel_post", async (ctx) => {
    const channelID = ctx.channelPost.sender_chat.id;
    const messageID = ctx.channelPost.message_id;
    const data = await autoViewDetails(channelID);
    if (data === null) return;
    const { viewCount, postCount, speed, channel_username } = data;
    const link = `https://t.me/${channel_username}/${messageID}`;
    if (postCount > 0) {
      if (postCount == 1) {
        await removeAutoView(channelID, 1);
      } else {
        await deductPostCount(channelID);
      }
      if (speed === "slow") {
        const runs = 15;
        const qty = `${viewCount / runs}`;
        const interval = 1;
        const json = {
          service: 1224,
          link: link,
          quantity: `${parseInt(qty)}`,
          interval: interval,
          runs: runs,
        };
        const response = await orderService(json);
        console.log(response)
      } else if (speed === "fast") {
        const json = {
          service: 1224,
          link: link,
          quantity: viewCount,
        };
        const response = await orderService(json);
        console.log(response)
      }
    }
  });

export default composer;
