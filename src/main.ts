import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getStalePendingOrders } from "./queries/order_queries";
import { sendSlackMessage } from "./slack";

const ALERT_CHANNEL = "#order-alerts";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db, false);

  const staleOrders = await getStalePendingOrders(db);
  for (const order of staleOrders) {
    const message =
      `*Stale Pending Order Alert*\n` +
      `Order #${order.order_number} has been pending for ${order.days_pending} day(s).\n` +
      `Customer: ${order.customer_name}\n` +
      `Phone: ${order.phone ?? "N/A"}`;
    await sendSlackMessage(ALERT_CHANNEL, message);
  }
}

main();
