import { bot } from "./bot.ts";

bot.start({
  drop_pending_updates: true
});


Deno.addSignalListener("SIGINT", () => bot.stop());
Deno.addSignalListener("SIGTERM", () => bot.stop());