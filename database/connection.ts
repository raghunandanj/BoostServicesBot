import { MongoClient } from "mongo";
import config from "env";
const client = new MongoClient();
let MONGO_URL = config.MONGO_URL;
if (!MONGO_URL.endsWith("authMechanism=SCRAM-SHA-1")) {
  MONGO_URL += "&authMechanism=SCRAM-SHA-1";
}
try {
  await client.connect(MONGO_URL);
  console.log("Connected To Mongo DB");
} catch (err) {
  console.error("Error connecting to MongoDB", err);
}

export const db = client.database(config.BOT_USERNAME);
