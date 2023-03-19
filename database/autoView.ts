import { db } from "./connection.ts";
import { viewSchema } from "interfaces";

const autoView = db.collection<viewSchema>("autoView");

export async function addAutoViewChannel(
  id: number,
  username: string | undefined,
  postCount: number,
  viewCount: number,
  speed: string,
) {
  const data = await autoView.findOne({ channel_id: id });
  if (data) return;
  await autoView.insertOne({
    channel_id: id,
    channel_username: username,
    postCount: postCount,
    viewCount: viewCount,
    speed: speed,
  });
}

export async function autoViewDetails(id: number) {
  const data = await autoView.find({ channel_id: id }).toArray();
  return data[0] ?? null;
}

export async function deductPostCount(id: number) {
  await autoView.updateOne({ channel_id: id }, { $inc: { postCount: -1 } }, {
    upsert: true,
  });
}

export async function removeAutoView(channel_id: number, postCount: number) {
  await autoView.deleteOne({ channel_id: channel_id, postCount: postCount });
}
