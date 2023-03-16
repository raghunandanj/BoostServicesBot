import { MongoClient, ObjectId } from "mongo";
import config from "./env.ts";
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

interface UserSchema {
  _id: ObjectId;
  userID: number;
  balance: number;
  lastDeposit: string;
  invitedBy: number;
  bonus: Date;
  ban: boolean;
}

interface viewSchema {
  _id: ObjectId;
  channel_id: number;
  channel_username: string | undefined;
  postCount: number;
  viewCount: number;
  speed: string;
}

interface depositSchema {
  _id: ObjectId;
  orderID: string;
}

const db = client.database(config.BOT_USERNAME);

const users = db.collection<UserSchema>("USERS");
const autoView = db.collection<viewSchema>("autoView");
const deposit = db.collection<depositSchema>("Deposits");

export async function newUser(chatID: number, invitedBy: number) {
  const data = await users.findOne({ userID: chatID });
  if (data) return false;
  await users.insertOne({
    userID: chatID,
    balance: 0,
    lastDeposit: "none",
    invitedBy: invitedBy,
    bonus: new Date(0, 0, 0),
    ban: false,
  });
}

export async function updateBalance(chatID: number, amount: number) {
  const data = await users.findOne({ userID: chatID });
  if (!data) {
    await users.insertOne({
      userID: chatID,
      balance: amount,
      lastDeposit: "none",
      invitedBy: 1117956586,
      bonus: new Date(0, 0, 0),
      ban: false,
    });
    return;
  }
  await users.updateOne({ userID: chatID }, { $inc: { balance: amount } }, {
    upsert: true,
  });
}

export async function updateDeposit(chatID: number, deposit: string) {
  const data = await users.findOne({ userID: chatID });
  if (!data) {
    await users.insertOne({
      userID: chatID,
      balance: 0,
      lastDeposit: "none",
      invitedBy: 1117956586,
      bonus: new Date(0, 0, 0),
      ban: false,
    });
    return;
  }
  await users.updateOne(
    { userID: chatID },
    { $set: { lastDeposit: deposit } },
    {
      upsert: true,
    },
  );
}

export async function updateBan(chatID: number, status: boolean) {
  const data = await users.findOne({ userID: chatID });
  if (!data) {
    await users.insertOne({
      userID: chatID,
      balance: 0,
      lastDeposit: "none",
      invitedBy: 1117956586,
      bonus: new Date(0, 0, 0),
      ban: status,
    });
    return;
  }
  await users.updateOne(
    { userID: chatID },
    { $set: { ban: status } },
    {
      upsert: true,
    },
  );
}

export async function getUserDetails(chatID: number) {
  const data = await users.find({ userID: chatID }).toArray();
  return data[0] ?? null;
}

export async function countUsers() {
  const count = await users.countDocuments({ userID: { $ne: 0 } });
  return count;
}

export async function usersList() {
  const data = await users.find({ userID: { $ne: 0 } }).toArray();
  const userlist = [];
  for (const user of data) {
    userlist.push(user.userID);
  }
  return userlist;
}

export async function canClaimBonus(chatID: number) {
  const data = await users.find({ userID: chatID }).toArray();
  if (!data) {
    await users.insertOne({
      userID: chatID,
      balance: 0,
      lastDeposit: "none",
      invitedBy: 1117956586,
      bonus: new Date(0, 0, 0),
      ban: false,
    });
    return;
  }
  const { bonus } = data[0];
  let duration_in_hours;
  if (new Date(0, 0, 0).getTime() === bonus.getTime()) {
    duration_in_hours = 24;
    await users.updateOne({ userID: chatID }, { $set: { bonus: new Date() } }, {
      upsert: true,
    });
  } else {
    duration_in_hours = (new Date().getTime() - bonus.getTime()) / 1000 / 60 /
      60;
  }
  if (duration_in_hours >= 24) {
    await users.updateOne({ userID: chatID }, { $set: { bonus: new Date() } }, {
      upsert: true,
    });
    return true;
  } else return false;
}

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

export async function newDeposit(orderID: string) {
  await deposit.insertOne({ orderID: orderID });
}

export async function isValidDeposit(orderID: string) {
  const data = await deposit.findOne({ orderID: orderID });
  if (!data) return true;
  else return false;
}

export async function invitedFromID(userID:number) {
  const data = await users.find({ userID : userID }).toArray();
  return data[0].invitedBy;
}

export async function updateAll() {
  await users.updateMany({}, {
    $set: {
      invitedBy: 1117956586,
    },
  }, { upsert: false, multi: true });
}
