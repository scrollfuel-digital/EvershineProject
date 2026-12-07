// src/components/orders/OrderCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Package, Trash2 } from "lucide-react";
import { formatOrderDate, getMatchedProductsByIds } from "../../services/orderService";

export default function OrderCard({ order, productMap, onDelete = null }) {
  const items = getMatchedProductsByIds(order?.productIds, productMap);
  const primary = items[0];

  const imageContent = primary?.imageUrl ? (
    <img
      src={primary.imageUrl}
      alt={primary.title}
      className="w-full sm:w-[300px] h-[260px] sm:h-[300px] object-contain rounded-xl bg-[#fffdf9] shrink-0"
      loading="lazy"
    />
  ) : (
    <div className="w-full sm:w-[300px] h-[260px] sm:h-[300px] rounded-xl bg-[#fffdf9] flex items-center justify-center shrink-0">
      <Package className="w-16 h-16 text-[#c4a574]" />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-[#c4a574]/35 p-5 sm:p-6 flex flex-col md:flex-row md:items-start gap-6 sm:gap-8">
      {/* Left: 300x300 Product Image */}
      {primary?.slug ? (
        <Link to={`/products/${primary.slug}`} className="shrink-0 block">
          {imageContent}
        </Link>
      ) : (
        <div className="shrink-0">{imageContent}</div>
      )}

      {/* Right: Title & Plain Order Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Top: Product Title(s) */}
          <div className="space-y-1">
            {items.length > 0 ? (
              items.map((item) =>
                item.slug ? (
                  <Link
                    key={item.id}
                    to={`/products/${item.slug}`}
                    className="block text-xl sm:text-2xl font-bold text-neutral-900 hover:text-[#004060] transition-colors"
                  >
                    {item.title}
                  </Link>
                ) : (
                  <p key={item.id} className="text-xl sm:text-2xl font-bold text-neutral-900">
                    {item.title}
                  </p>
                )
              )
            ) : (
              <p className="text-xl sm:text-2xl font-bold text-neutral-900">Order</p>
            )}
          </div>

          {/* Below Title: Clean Order Details (no boxes) */}
          <dl className="space-y-2 text-sm sm:text-base text-slate-700">
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold text-neutral-900">Order ID:</dt>
              <dd className="font-mono text-slate-700 break-all">{order.orderId}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold text-neutral-900">Order Placed:</dt>
              <dd>{formatOrderDate(order.createdAt)}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold text-neutral-900">Customer:</dt>
              <dd>{order.customerName || "N/A"}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold text-neutral-900">Phone:</dt>
              <dd>{order.phone || "N/A"}</dd>
            </div>
          </dl>
        </div>

        {/* Actions */}
        {(primary?.slug || typeof onDelete === "function") && (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {primary?.slug && (
              <Link
                to={`/products/${primary.slug}`}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#004060] hover:bg-[#003350] text-white text-sm sm:text-base font-semibold transition-colors"
              >
                View Product
              </Link>
            )}
            {typeof onDelete === "function" && (
              <button
                type="button"
                onClick={() => onDelete(order)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm sm:text-base font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Order</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
