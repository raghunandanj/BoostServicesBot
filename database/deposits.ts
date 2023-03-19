import { db } from "./connection.ts";
import { depositSchema } from "interfaces";

const deposit = db.collection<depositSchema>("Deposits");
export async function newDeposit(orderID: string) {
  await deposit.insertOne({ orderID: orderID });
}

export async function isValidDeposit(orderID: string) {
  const data = await deposit.findOne({ orderID: orderID });
  if (!data) return true;
  else return false;
}
