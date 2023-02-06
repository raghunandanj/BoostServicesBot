import config from "../env.ts";
// deno-lint-ignore ban-types
export async function orderService(data: Object) {
  const initials = {
    key: config.API_KEY,
    action: "add",
  };
  const finalData = Object.assign(initials, data);
  const response = await fetch(`${config.API_URL}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(finalData),
  });
  return response.json();
}
export async function getOrderDetails(orderID: number) {
  const json = {
    key: config.API_KEY,
    action: "status",
    order: orderID,
  };
  const response = await fetch(`${config.API_URL}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(json),
  });
  return response.json();
}
export async function getServiceRate(serviceID: number){
  const json = {
    key : config.API_KEY,
    action: "services"
  }
  const response = await fetch(`${config.API_URL}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(json),
  });
  console.info(await response.arrayBuffer())
  
}
export function isNumber(value: string | number) {
  return ((value != null) &&
    (value !== "") &&
    !isNaN(Number(value.toString())));
}
