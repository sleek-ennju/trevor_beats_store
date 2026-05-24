import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";

const orders = [
  {
    id: "PAY-001",
    customer: "Daniel Johnson",
    amount: "$150.00",
    status: "Paid",
    date: "May 14, 2026",
  },
  {
    id: "PAY-002",
    customer: "Sarah Adams",
    amount: "$45.00",
    status: "Paid",
    date: "May 14, 2026",
  },
  {
    id: "PAY-003",
    customer: "David Elvis",
    amount: "$800.00",
    status: "Paid",
    date: "May 13, 2026",
  },
  {
    id: "PAY-004",
    customer: "Jason Andrew",
    amount: "$125.00",
    status: "Pending",
    date: "May 13, 2026",
  },
  {
    id: "PAY-005",
    customer: "Rhea Novak",
    amount: "$750.00",
    status: "Paid",
    date: "May 12, 2026",
  },
];

export function RecentOrdersCard() {
  return (
    <section className="h-fit overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045] backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">
            Recent Orders
          </h2>
          <p className="mt-1 text-xs text-white/40">
            Latest beat and service payments
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover"
        >
          View all
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-[0.14em] text-white/35">
              <th className="px-5 py-4 font-medium">Order ID</th>
              <th className="px-5 py-4 font-medium">Customer</th>
              <th className="px-5 py-4 font-medium">Amount</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {orders.map((order) => (
              <tr key={order.id} className="text-sm text-white/65">
                <td className="px-5 py-4 font-medium text-white/80">
                  {order.id}
                </td>
                <td className="px-5 py-4">{order.customer}</td>
                <td className="px-5 py-4">{order.amount}</td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {order.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-white/45">{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}