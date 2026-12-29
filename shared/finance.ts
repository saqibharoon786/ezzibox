import type { FinanceSummary, StoreOrder } from "./store";

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function totalOf(list: StoreOrder[]) {
  return list.reduce((total, order) => total + order.total, 0);
}

export function summarizeFinance(orders: StoreOrder[], now = new Date()): FinanceSummary {
  const live = orders.filter((order) => order.status !== "cancelled");
  const collectedOrders = live.filter((order) => order.status === "paid" || order.status === "shipped");
  const awaitingOrders = live.filter((order) => order.status === "pending");
  const sales = totalOf(live);
  const units = live.reduce(
    (total, order) => total + order.items.reduce((count, item) => count + item.qty, 0),
    0,
  );
  const todayKey = dayKey(now);
  const today = totalOf(live.filter((order) => dayKey(new Date(order.createdAt)) === todayKey));

  const categoryMap = new Map<string, { total: number; units: number }>();
  const paymentMap = new Map<string, { total: number; orders: number }>();

  for (const order of live) {
    const payment = paymentMap.get(order.payment) ?? { total: 0, orders: 0 };
    payment.total += order.total;
    payment.orders += 1;
    paymentMap.set(order.payment, payment);

    for (const item of order.items) {
      const category = categoryMap.get(item.category) ?? { total: 0, units: 0 };
      category.total += item.price * item.qty;
      category.units += item.qty;
      categoryMap.set(item.category, category);
    }
  }

  return {
    sales,
    collected: totalOf(collectedOrders),
    awaiting: totalOf(awaitingOrders),
    orders: live.length,
    units,
    average: live.length === 0 ? 0 : Math.round(sales / live.length),
    today,
    byCategory: [...categoryMap.entries()]
      .map(([category, value]) => ({ category, ...value }))
      .toSorted((a, b) => b.total - a.total),
    byPayment: [...paymentMap.entries()]
      .map(([payment, value]) => ({ payment, ...value }))
      .toSorted((a, b) => b.total - a.total),
  };
}
