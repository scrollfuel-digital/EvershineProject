// src/pages/Admin/orders/OrderAdminView.jsx
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ShoppingBag,
  Layers,
  FileText,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Phone,
  User,
  Calendar,
  Package,
} from "lucide-react";
import {
  fetchAdminOrders,
  deleteAdminOrder,
  getCachedAdminOrdersPage,
  removeOrderFromAdminCache,
  formatOrderDate,
} from "../../../services/orderService";
import BlogPagination from "../../../components/ui/BlogPagination";

export default function OrderAdminView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = Math.max(0, (parseInt(searchParams.get("page"), 10) || 1) - 1);

  const [page, setPage] = useState(initialPage);
  const [pageData, setPageData] = useState(() => getCachedAdminOrdersPage(initialPage));
  const [loading, setLoading] = useState(() => !getCachedAdminOrdersPage(initialPage));
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const next = new URLSearchParams();
    if (page > 0) next.set("page", String(page + 1));
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  useEffect(() => {
    const cached = getCachedAdminOrdersPage(page);
    if (cached) {
      setPageData(cached);
      setLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    async function loadOrders() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAdminOrders({ page });
        if (isMounted) setPageData(data);
      } catch (err) {
        if (isMounted) {
          setError(err?.response?.data?.message || err?.message || "Failed to load orders.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [page]);

  const handleRetry = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAdminOrders({ page, force: true });
      setPageData(data);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.orderId || deleting) return;
    try {
      setDeleting(true);
      setError(null);
      await deleteAdminOrder(deleteTarget.orderId);
      setPageData((prev) => {
        if (!prev) return prev;
        const nextContent = prev.content.filter((o) => o.orderId !== deleteTarget.orderId);
        const updated = {
          ...prev,
          content: nextContent,
          numberOfElements: nextContent.length,
          totalElements: Math.max(0, (prev.totalElements || 0) - 1),
        };
        removeOrderFromAdminCache(page, updated);
        return updated;
      });
      setStatusMessage(`Order ${deleteTarget.orderId} deleted successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to delete order.");
    } finally {
      setDeleting(false);
    }
  };

  const orders = pageData?.content || [];
  const totalElements = pageData?.totalElements ?? orders.length;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const statsCards = [
    { label: "Total Orders", value: loading ? "—" : totalElements, icon: ShoppingBag },
    { label: "Showing on Page", value: loading ? "—" : orders.length, icon: Layers },
    { label: "Total Pages", value: loading ? "—" : totalPages, icon: FileText },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#c4a574]/30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 font-display tracking-tight flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6 text-[#c4a574]" />
            <span>Orders Dashboard</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            View and manage customer orders across the store.
          </p>
        </div>
      </div>

      {/* Dashboard Stats (matches UserAdminView) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-[#c4a574]/35 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm sm:text-base font-semibold text-neutral-700">
                  {card.label}
                </span>
                <Icon className="w-5 h-5 text-[#c4a574]" />
              </div>
              <div className="text-3xl sm:text-4xl font-bold text-neutral-900 font-display mt-2">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback */}
      {statusMessage && (
        <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm sm:text-base font-semibold">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage(null)} className="font-bold cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm sm:text-base font-semibold">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Orders List */}
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-3 text-neutral-800 text-base font-semibold bg-white rounded-2xl border border-[#c4a574]/35">
          <Loader2 className="w-6 h-6 animate-spin text-[#c4a574]" />
          <span>Loading orders...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-16 px-6 text-center bg-white rounded-2xl border border-[#c4a574]/35 space-y-2">
          <ShoppingBag className="w-10 h-10 text-[#c4a574] mx-auto" />
          <h2 className="text-lg font-bold text-neutral-900">No Orders Found</h2>
          <p className="text-sm sm:text-base text-slate-600">
            Customer orders placed from the cart will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.orderId}
              className="bg-white rounded-2xl border border-[#c4a574]/35 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm font-semibold text-slate-500">Order ID:</span>
                  <span className="text-base font-bold font-mono text-neutral-900 break-all">
                    {order.orderId}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-sm sm:text-base text-slate-700">
                  <div className="flex items-center gap-2 min-w-0">
                    <User className="w-4 h-4 text-[#c4a574] shrink-0" />
                    <span className="font-semibold text-neutral-900 truncate">
                      {order.customerName || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#c4a574] shrink-0" />
                    <span>{order.phone || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#c4a574] shrink-0" />
                    <span>
                      {Array.isArray(order.productIds) ? order.productIds.length : 0} product(s)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#c4a574] shrink-0" />
                    <span>{formatOrderDate(order.createdAt)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(order)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm sm:text-base font-semibold transition-colors cursor-pointer shrink-0 self-start lg:self-center"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {orders.length > 0 && (
        <BlogPagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#c4a574]/35 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <Trash2 className="w-5 h-5" />
                <h3 className="text-lg font-bold text-neutral-900 font-display">Delete Order</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-700">
              Are you sure you want to delete order{" "}
              <span className="font-mono font-bold text-neutral-900 break-all">
                {deleteTarget.orderId}
              </span>{" "}
              for <span className="font-semibold">{deleteTarget.customerName || "this customer"}</span>?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm sm:text-base font-semibold text-neutral-800 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm sm:text-base font-semibold cursor-pointer disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{deleting ? "Deleting..." : "Delete Order"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
