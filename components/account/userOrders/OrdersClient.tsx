// "use client";

// import React from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { useQueryClient } from "@tanstack/react-query";
// import {
//   ShoppingBag,
//   ArrowRight,
//   Package,
//   ChevronRight,
//   Download,
// } from "lucide-react";
// import { UserOrder } from "@/lib/queries/account";
// import { accountKeys } from "@/lib/queries/account.queries";
// import { ROUTES } from "@/constants/routes";

// const INVOICE_ALLOWED = ["confirmed", "shipped", "delivered"];

// const STATUS_CONFIG: Record<string, { text: string; dot: string }> = {
//   pending: { text: "text-amber-600", dot: "bg-amber-400" },
//   confirmed: { text: "text-blue-600", dot: "bg-blue-400" },
//   processing: { text: "text-violet-600", dot: "bg-violet-400" },
//   shipped: { text: "text-sky-600", dot: "bg-sky-400" },
//   delivered: { text: "text-emerald-600", dot: "bg-emerald-400" },
//   cancelled: { text: "text-red-500", dot: "bg-red-400" },
// };

// const PAYMENT_CONFIG: Record<string, { label: string; classes: string }> = {
//   cod: {
//     label: "Cash on Delivery",
//     classes: "text-stone-500 bg-stone-100 border-stone-200",
//   },
//   bkash: {
//     label: "bKash",
//     classes: "text-pink-600 bg-pink-50 border-pink-200",
//   },
// };

// function PaymentBadge({ method }: { method: string | null }) {
//   if (!method) return null;
//   const cfg = PAYMENT_CONFIG[method] ?? {
//     label: method,
//     classes: "text-stone-500 bg-stone-100 border-stone-200",
//   };
//   return (
//     <span
//       className={`inline-flex items-center text-[9px] tracking-[0.12em] uppercase font-semibold border px-2 py-0.5 ${cfg.classes}`}
//     >
//       {cfg.label}
//     </span>
//   );
// }

// function DownloadInvoiceButton({ orderId }: { orderId: string }) {
//   const [loading, setLoading] = React.useState(false);

//   const handleDownload = async () => {
//     setLoading(true);
//     try {
//       const res = await fetch(`/api/invoice/${orderId}`);
//       if (!res.ok) throw new Error("Failed");
//       const blob = await res.blob();
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = `nixbird-invoice-${orderId.slice(0, 8)}.pdf`;
//       a.click();
//       URL.revokeObjectURL(url);
//     } catch {
//       alert("Invoice download failed. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <button
//       onClick={handleDownload}
//       disabled={loading}
//       className="group inline-flex items-center gap-2 text-[9px] tracking-[0.2em] uppercase font-medium
//         text-stone-600 hover:text-white bg-stone-100 hover:bg-stone-900
//         border border-stone-300 hover:border-stone-900 px-3 py-2 sm:px-4
//         transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
//     >
//       <Download
//         className="w-3 h-3 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
//         strokeWidth={1.5}
//       />
//       <span className="hidden sm:inline">
//         {loading ? "Generating…" : "Invoice"}
//       </span>
//       <span className="sm:hidden">{loading ? "…" : "Invoice"}</span>
//     </button>
//   );
// }

// interface Props {
//   orders: UserOrder[];
//   userId: string;
// }

// export default function OrdersClient({ orders, userId }: Props) {
//   const queryClient = useQueryClient();

//   React.useEffect(() => {
//     queryClient.setQueryData(accountKeys.orders(userId), orders);
//   }, [queryClient, userId, orders]);

//   if (orders.length === 0) {
//     return (
//       <div className="bg-white flex flex-col items-center justify-center py-28 gap-5">
//         <ShoppingBag className="w-6 h-6 text-stone-200" strokeWidth={1} />
//         <div className="text-center">
//           <p
//             className="text-[24px] font-light text-stone-500 mb-1"
//             style={{ fontFamily: "var(--font-cormorant)" }}
//           >
//             No orders yet
//           </p>
//           <p className="text-[11px] text-stone-300 tracking-[0.08em] uppercase">
//             Start shopping to see your orders here
//           </p>
//         </div>
//         <Link
//           href={ROUTES.home}
//           className="flex items-center gap-2.5 px-8 py-3.5 bg-stone-900 hover:bg-stone-800 text-white text-[10px] tracking-[0.2em] uppercase transition-colors mt-2"
//         >
//           Shop Now <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
//         </Link>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-2">
//       {orders.map((order) => {
//         const status = order.status ?? "pending";
//         const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
//         const canDownload = INVOICE_ALLOWED.includes(status);

//         return (
//           <div key={order.id} className="bg-white overflow-hidden">
//             <div className="flex items-start justify-between px-6 lg:px-10 pt-6 pb-5">
//               <div>
//                 <p
//                   className="text-[26px] lg:text-[30px] font-light text-stone-900 leading-none mb-1.5"
//                   style={{ fontFamily: "var(--font-cormorant)" }}
//                 >
//                   ৳{order.total_price.toLocaleString()}
//                 </p>
//                 <div className="flex items-center gap-3 text-[11px] text-stone-400 tracking-wide">
//                   <span className="font-mono tracking-wider">
//                     #{order.id.slice(0, 8).toUpperCase()}
//                   </span>
//                   <span className="text-stone-200">·</span>
//                   {order.created_at && (
//                     <>
//                       <span>
//                         {new Date(order.created_at).toLocaleDateString(
//                           "en-US",
//                           { day: "numeric", month: "short", year: "numeric" },
//                         )}
//                       </span>
//                       <span className="text-stone-200">·</span>
//                     </>
//                   )}
//                   <span>
//                     {order.order_items.length} item
//                     {order.order_items.length !== 1 ? "s" : ""}
//                   </span>
//                 </div>
//                 <div className="mt-2">
//                   <PaymentBadge method={order.payment_method} />
//                 </div>
//                 {order.notes && (
//                   <p className="mt-2 text-[11px] text-stone-400 tracking-wide italic max-w-xs">
//                     {order.notes}
//                   </p>
//                 )}
//               </div>

//               <div className="flex flex-col items-end gap-2 mt-0.5">
//                 <span
//                   className={`flex items-center gap-1.5 text-[9px] tracking-[0.12em] uppercase font-semibold ${cfg.text}`}
//                 >
//                   <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
//                   {status.charAt(0).toUpperCase() + status.slice(1)}
//                 </span>
//                 {canDownload && <DownloadInvoiceButton orderId={order.id} />}
//               </div>
//             </div>

//             <div className="h-px bg-stone-100 mx-6 lg:mx-10" />

//             <div className="px-6 lg:px-10 pb-5">
//               {order.order_items.slice(0, 3).map((item, i) => (
//                 <div
//                   key={item.id}
//                   className={`flex items-center gap-4 py-4 ${i < Math.min(order.order_items.length, 3) - 1 ? "border-b border-stone-50" : ""}`}
//                 >
//                   <div className="relative w-10 h-[52px] bg-stone-100 shrink-0 overflow-hidden">
//                     {item.product_image ? (
//                       <Image
//                         src={item.product_image}
//                         alt={item.product_name}
//                         fill
//                         className="object-cover"
//                         sizes="40px"
//                       />
//                     ) : (
//                       <div className="w-full h-full flex items-center justify-center">
//                         <Package
//                           className="w-3.5 h-3.5 text-stone-300"
//                           strokeWidth={1.5}
//                         />
//                       </div>
//                     )}
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <p className="text-[13px] text-stone-800 line-clamp-1 tracking-wide font-medium">
//                       {item.product_name}
//                     </p>
//                     <p className="text-[11px] text-stone-400 mt-0.5 tracking-wide">
//                       {item.size}&nbsp;·&nbsp;Qty {item.quantity}
//                     </p>
//                   </div>
//                   <p className="text-[13px] text-stone-700 shrink-0 tabular-nums">
//                     ৳{(item.price * item.quantity).toLocaleString()}
//                   </p>
//                 </div>
//               ))}
//               {order.order_items.length > 3 && (
//                 <p className="text-[11px] text-stone-400 pt-2 pb-1 flex items-center gap-1 tracking-[0.06em]">
//                   <ChevronRight className="w-3 h-3" strokeWidth={1.5} />
//                   {order.order_items.length - 3} more item
//                   {order.order_items.length - 3 !== 1 ? "s" : ""} in this order
//                 </p>
//               )}
//             </div>
//           </div>
//         );
//       })}
//     </div>
//   );
// }

"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";
import {
  ShoppingBag,
  ArrowRight,
  Package,
  ChevronRight,
  Download,
} from "lucide-react";
import { UserOrder } from "@/lib/queries/account";
import { accountKeys } from "@/lib/queries/account.queries";
import { ROUTES } from "@/constants/routes";
import { OrderTimeline } from "./OrderTimeline";

const INVOICE_ALLOWED = ["confirmed", "shipped", "delivered"];

const STATUS_CONFIG: Record<string, { text: string; dot: string }> = {
  pending: { text: "text-amber-600", dot: "bg-amber-400" },
  confirmed: { text: "text-blue-600", dot: "bg-blue-400" },
  processing: { text: "text-violet-600", dot: "bg-violet-400" },
  shipped: { text: "text-sky-600", dot: "bg-sky-400" },
  delivered: { text: "text-emerald-600", dot: "bg-emerald-400" },
  cancelled: { text: "text-red-500", dot: "bg-red-400" },
};

const PAYMENT_CONFIG: Record<string, { label: string; classes: string }> = {
  cod: {
    label: "Cash on Delivery",
    classes: "text-stone-500 bg-stone-100 border-stone-200",
  },
  bkash: {
    label: "bKash",
    classes: "text-pink-600 bg-pink-50 border-pink-200",
  },
};

function PaymentBadge({ method }: { method: string | null }) {
  if (!method) return null;
  const cfg = PAYMENT_CONFIG[method] ?? {
    label: method,
    classes: "text-stone-500 bg-stone-100 border-stone-200",
  };
  return (
    <span
      className={`inline-flex items-center text-[9px] tracking-[0.12em] uppercase font-semibold border px-2 py-0.5 ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}

function DownloadInvoiceButton({ orderId }: { orderId: string }) {
  const [loading, setLoading] = React.useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/invoice/${orderId}`);
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nixbird-invoice-${orderId.slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Invoice download failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="group inline-flex items-center gap-2 text-[9px] tracking-[0.2em] uppercase font-medium
        text-stone-600 hover:text-white bg-stone-100 hover:bg-stone-900
        border border-stone-300 hover:border-stone-900 px-3 py-2 sm:px-4
        transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
    >
      <Download
        className="w-3 h-3 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
        strokeWidth={1.5}
      />
      <span className="hidden sm:inline">
        {loading ? "Generating…" : "Invoice"}
      </span>
      <span className="sm:hidden">{loading ? "…" : "Invoice"}</span>
    </button>
  );
}

interface Props {
  orders: UserOrder[];
  userId: string;
}

export default function OrdersClient({ orders, userId }: Props) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    queryClient.setQueryData(accountKeys.orders(userId), orders);
  }, [queryClient, userId, orders]);

  if (orders.length === 0) {
    return (
      <div className="bg-white flex flex-col items-center justify-center py-28 gap-5">
        <ShoppingBag className="w-6 h-6 text-stone-200" strokeWidth={1} />
        <div className="text-center">
          <p
            className="text-[24px] font-light text-stone-500 mb-1"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            No orders yet
          </p>
          <p className="text-[11px] text-stone-300 tracking-[0.08em] uppercase">
            Start shopping to see your orders here
          </p>
        </div>
        <Link
          href={ROUTES.home}
          className="flex items-center gap-2.5 px-8 py-3.5 bg-stone-900 hover:bg-stone-800 text-white text-[10px] tracking-[0.2em] uppercase transition-colors mt-2"
        >
          Shop Now <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {orders.map((order) => {
        const status = order.status ?? "pending";
        const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
        const canDownload = INVOICE_ALLOWED.includes(status);

        return (
          <div key={order.id} className="bg-white overflow-hidden">
            {/* ── Header ── */}
            <div className="flex items-start justify-between px-6 lg:px-10 pt-6 pb-5">
              <div>
                <p
                  className="text-[26px] lg:text-[30px] font-light text-stone-900 leading-none mb-1.5"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  ৳{order.total_price.toLocaleString()}
                </p>
                <div className="flex items-center gap-3 text-[11px] text-stone-400 tracking-wide">
                  <span className="font-mono tracking-wider">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </span>
                  <span className="text-stone-200">·</span>
                  {order.created_at && (
                    <>
                      <span>
                        {new Date(order.created_at).toLocaleDateString(
                          "en-US",
                          { day: "numeric", month: "short", year: "numeric" },
                        )}
                      </span>
                      <span className="text-stone-200">·</span>
                    </>
                  )}
                  <span>
                    {order.order_items.length} item
                    {order.order_items.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="mt-2">
                  <PaymentBadge method={order.payment_method} />
                </div>
                {order.notes && (
                  <p className="mt-2 text-[11px] text-stone-400 tracking-wide italic max-w-xs">
                    {order.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-2 mt-0.5">
                <span
                  className={`flex items-center gap-1.5 text-[9px] tracking-[0.12em] uppercase font-semibold ${cfg.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
                {canDownload && <DownloadInvoiceButton orderId={order.id} />}
              </div>
            </div>

            {/* ── Timeline ── */}
            <div className="h-px bg-stone-100 mx-6 lg:mx-10" />
            <OrderTimeline status={order.status} createdAt={order.created_at} />

            {/* ── Items ── */}
            <div className="h-px bg-stone-100 mx-6 lg:mx-10" />
            <div className="px-6 lg:px-10 pb-5">
              {order.order_items.slice(0, 3).map((item, i) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-4 py-4 ${
                    i < Math.min(order.order_items.length, 3) - 1
                      ? "border-b border-stone-50"
                      : ""
                  }`}
                >
                  <div className="relative w-10 h-[52px] bg-stone-100 shrink-0 overflow-hidden">
                    {item.product_image ? (
                      <Image
                        src={item.product_image}
                        alt={item.product_name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package
                          className="w-3.5 h-3.5 text-stone-300"
                          strokeWidth={1.5}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-stone-800 line-clamp-1 tracking-wide font-medium">
                      {item.product_name}
                    </p>
                    <p className="text-[11px] text-stone-400 mt-0.5 tracking-wide">
                      {item.size}&nbsp;·&nbsp;Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-[13px] text-stone-700 shrink-0 tabular-nums">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
              {order.order_items.length > 3 && (
                <p className="text-[11px] text-stone-400 pt-2 pb-1 flex items-center gap-1 tracking-[0.06em]">
                  <ChevronRight className="w-3 h-3" strokeWidth={1.5} />
                  {order.order_items.length - 3} more item
                  {order.order_items.length - 3 !== 1 ? "s" : ""} in this order
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
