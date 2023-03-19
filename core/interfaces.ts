import { ObjectId } from "mongo";

export interface UserSchema {
  _id: ObjectId;
  userID: number;
  balance: number;
  lastDeposit: string;
  invitedBy: number;
  bonus: Date;
  ban: boolean;
}

export interface viewSchema {
  _id: ObjectId;
  channel_id: number;
  channel_username: string | undefined;
  postCount: number;
  viewCount: number;
  speed: string;
}

export interface depositSchema {
  _id: ObjectId;
  orderID: string;
}
