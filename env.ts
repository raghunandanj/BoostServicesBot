import { config } from "dotenv";
import { cleanEnv, str } from "envalid";

await config({ export: true });
export default cleanEnv(Deno.env.toObject(), {
  BOT_TOKEN: str(),
  MONGO_URL: str(),
  BOT_USERNAME: str(),
  API_KEY: str(),
  API_URL: str(),
  LOGS_USERNAME: str()
});
