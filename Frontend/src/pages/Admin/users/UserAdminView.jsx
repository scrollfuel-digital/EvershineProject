// src/pages/Admin/users/UserAdminView.jsx
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Loader2,
  AlertCircle,
  FileText,
  Layers,
} from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";
import {
  fetchAvailableUsers,
  getCachedAvailableUsers,
} from "../../../services/userService";
import BlogPagination from "../../../components/ui/BlogPagination";

const SORT_BY_OPTIONS = [
  { value: "name", label: "Sort: Name" },
  { value: "username", label: "Sort: Username" },
  { value: "phoneNum", label: "Sort: Phone" },
];

const SORT_DIR_OPTIONS = [
  { value: "true", label: "Ascending (A → Z)" },
  { value: "false", label: "Descending (Z → A)" },
];

export default function UserAdminView() {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPage = Math.max(0, (parseInt(searchParams.get("page"), 10) || 1) - 1);
  const rawSortBy = searchParams.get("sortBy");
  const initialSortBy = ["name", "username", "phoneNum"].includes(rawSortBy) ? rawSortBy : "name";
  const initialAscending = searchParams.get("ascending") !== "false";

  const [page, setPage] = useState(initialPage);
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [ascending, setAscending] = useState(initialAscending);

  const [pageData, setPageData] = useState(
    () => getCachedAvailableUsers(initialPage, 10, initialSortBy, initialAscending)
  );
  const [loading, setLoading] = useState(
    () => !getCachedAvailableUsers(initialPage, 10, initialSortBy, initialAscending)
  );
  const [error, setError] = useState(null);

  // Sync URL query params
  useEffect(() => {
    const next = new URLSearchParams();
    if (page > 0) next.set("page", String(page + 1));
    if (sortBy !== "name") next.set("sortBy", sortBy);
    if (!ascending) next.set("ascending", "false");

    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [page, sortBy, ascending, searchParams, setSearchParams]);

  // Fetch paginated users only if not cached
  useEffect(() => {
    if (getCachedAvailableUsers(page, 10, sortBy, ascending)) return;

    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAvailableUsers({ page, size: 10, sortBy, ascending });
        if (isMounted) setPageData(data);
      } catch (err) {
        if (isMounted) {
          setError(err?.response?.data?.message || err?.message || "Failed to load users.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [page, sortBy, ascending]);

  const applyCached = (nextPage, nextSortBy, nextAsc) => {
    const cached = getCachedAvailableUsers(nextPage, 10, nextSortBy, nextAsc);
    if (cached) {
      setPageData(cached);
      setLoading(false);
      setError(null);
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    applyCached(newPage, sortBy, ascending);
  };

  const handleSortByChange = (newSortBy) => {
    setSortBy(newSortBy);
    setPage(0);
    applyCached(0, newSortBy, ascending);
  };

  const handleAscendingChange = (val) => {
    const nextAsc = val === "true";
    setAscending(nextAsc);
    setPage(0);
    applyCached(0, sortBy, nextAsc);
  };

  const users = pageData?.content || [];
  const totalElements = pageData?.totalElements ?? users.length;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  const statsCards = [
    { label: "Available Users", value: loading ? "—" : totalElements, icon: Users },
    { label: "Showing on Page", value: loading ? "—" : users.length, icon: Layers },
    { label: "Total Pages", value: loading ? "—" : totalPages, icon: FileText },
  ];

  const selectClass =
    "bg-white text-neutral-900 rounded-xl px-4 py-3 text-sm sm:text-base font-semibold border border-[#c4a574]/40 focus:outline-none focus:ring-2 focus:ring-[#c4a574] cursor-pointer";

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#c4a574]/30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 font-display tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#c4a574]" />
            <span>User Management</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            View registered users. Admin accounts are protected and cannot be updated or deleted.
          </p>
        </div>
      </div>

      {/* Dashboard Stats */}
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

      {/* URL-Synced Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-bold text-neutral-900 font-display">
          Available Users
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => handleSortByChange(e.target.value)}
            aria-label="Sort users by"
            className={selectClass}
          >
            {SORT_BY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={String(ascending)}
            onChange={(e) => handleAscendingChange(e.target.value)}
            aria-label="Sort direction"
            className={selectClass}
          >
            {SORT_DIR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm sm:text-base font-semibold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Users List */}
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-3 text-neutral-800 text-base font-semibold bg-white rounded-2xl border border-[#c4a574]/35">
          <Loader2 className="w-6 h-6 animate-spin text-[#c4a574]" />
          <span>Loading users...</span>
        </div>
      ) : users.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-[#c4a574]/35">
          <p className="text-base sm:text-lg font-semibold text-neutral-900">
            No users found.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {users.map((u, idx) => {
            const isSelfOrAdmin =
              (currentUser?.username &&
                u.username?.toLowerCase() === currentUser.username.toLowerCase()) ||
              u.role === "ROLE_ADMIN";

            return (
              <div
                key={u.username || idx}
                className="bg-white rounded-2xl border border-[#c4a574]/35 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base sm:text-lg font-bold text-neutral-900">
                      {u.name || "Unnamed User"}
                    </h3>
                    {isSelfOrAdmin && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fdf8ef] border border-[#c4a574]/50 text-sm font-semibold text-neutral-900">
                        <ShieldCheck className="w-4 h-4 text-[#c4a574]" />
                        <span>Admin (Protected)</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-sm sm:text-base text-slate-700">
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-[#c4a574] shrink-0" />
                      <span className="truncate">{u.username || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[#c4a574] shrink-0" />
                      <span>{u.phoneNo || u.phoneNum || "N/A"}</span>
                    </div>
                    <div className="flex items-start gap-2 sm:col-span-2 lg:col-span-1">
                      <MapPin className="w-4 h-4 text-[#c4a574] shrink-0 mt-1" />
                      <span className="leading-snug">{u.address || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {users.length > 0 && (
        <BlogPagination
          page={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
