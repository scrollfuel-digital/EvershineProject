// src/pages/Profile/ProfilePage.jsx
import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  User,
  Settings,
  Shield,
  PhoneCall,
  Mail,
  Phone,
  MapPin,
  Save,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  Menu,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AppSidebar from "../../components/ui/AppSidebar";
import { useAuth } from "../../hooks/useAuth";
import { getUserInfo, getCachedUserInfo } from "../../services/authService";
import {
  updateCurrentUserProfile,
  deleteCurrentUserAccount,
} from "../../services/userService";
import {
  fetchMyOrders,
  getCachedMyOrdersPage,
  formatOrderDate,
} from "../../services/orderService";

export default function ProfilePage() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get("tab");

  const cached = getCachedUserInfo();
  const [profile, setProfile] = useState(cached);
  const [loading, setLoading] = useState(() => Boolean(isAuthenticated && !cached));
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const [activeTab, setActiveTab] = useState(() =>
    urlTab === "orders" || urlTab === "settings" ? urlTab : "profile"
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [ordersPage, setOrdersPage] = useState(0);
  const [ordersData, setOrdersData] = useState(() => getCachedMyOrdersPage(0));
  const [ordersLoading, setOrdersLoading] = useState(
    () => urlTab === "orders" && !getCachedMyOrdersPage(0)
  );
  const [ordersError, setOrdersError] = useState(null);

  const [name, setName] = useState(cached?.name || "");
  const [phoneNum, setPhoneNum] = useState(cached?.phoneNo || cached?.phoneNum || "");
  const [address, setAddress] = useState(cached?.address || "");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || getCachedUserInfo()) return;

    let isMounted = true;
    async function loadProfile() {
      try {
        setLoading(true);
        setError(null);
        const data = await getUserInfo();
        if (isMounted && data) {
          setProfile(data);
          setName(data.name || "");
          setPhoneNum(data.phoneNo || data.phoneNum || "");
          setAddress(data.address || "");
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.response?.data?.message || "Unable to fetch profile details.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    setActiveTab(urlTab === "orders" || urlTab === "settings" ? urlTab : "profile");
  }, [urlTab]);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== "orders") return;
    const cachedOrders = getCachedMyOrdersPage(ordersPage);
    if (cachedOrders) {
      setOrdersData(cachedOrders);
      setOrdersError(null);
      setOrdersLoading(false);
      return;
    }

    let isMounted = true;
    async function loadOrders() {
      try {
        setOrdersLoading(true);
        setOrdersError(null);
        const data = await fetchMyOrders({ page: ordersPage });
        if (isMounted) setOrdersData(data);
      } catch (err) {
        if (isMounted) {
          setOrdersError(err?.response?.data?.message || err?.message || "Failed to load orders.");
        }
      } finally {
        if (isMounted) setOrdersLoading(false);
      }
    }
    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeTab, ordersPage]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (isAdmin) return;

    setError(null);
    setStatusMessage(null);

    if (!name.trim() || !phoneNum.trim() || !address.trim()) {
      setError("Name, phone number, and address are required.");
      return;
    }

    try {
      setSaving(true);
      await updateCurrentUserProfile({ name, address, phoneNum });
      setProfile((prev) => ({
        ...(prev || {}),
        name: name.trim(),
        phoneNo: phoneNum.trim(),
        address: address.trim(),
      }));
      setStatusMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (isAdmin) return;
    if (
      !window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      setError(null);
      setDeleting(true);
      await deleteCurrentUserAccount();
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to delete account."
      );
      setDeleting(false);
    }
  };

  const sidebarItems = [
    { id: "profile", label: "Profile", icon: User, type: "tab" },
    { id: "orders", label: "My Orders", icon: ShoppingBag, type: "tab" },
    { id: "settings", label: "Settings", icon: Settings, type: "tab" },
    { id: "privacy", label: "Privacy Policy", icon: Shield, type: "link", to: "/policy/privacy-policy" },
    { id: "contact", label: "Contact", icon: PhoneCall, type: "link", to: "/contact" },
  ];

  const infoItems = [
    { label: "Full Name", value: profile?.name || "N/A", icon: User },
    {
      label: "Email (Username)",
      value: profile?.username || user?.username || "N/A",
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: profile?.phoneNo || profile?.phoneNum || "N/A",
      icon: Phone,
    },
    { label: "Address", value: profile?.address || "N/A", icon: MapPin },
  ];

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-slate-300 text-base text-neutral-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#c4a574] focus:border-transparent";

  return (
    <main className="min-h-screen text-neutral-900 font-sans pt-[124px] sm:pt-[134px] lg:pt-[148px] pb-20 px-4 sm:px-6 lg:px-10 xl:px-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
        {/* MOBILE ACCOUNT BAR */}
        <div className="lg:hidden flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#004060] text-white border border-[#003860] shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white/15 text-[#FBBF24] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                My Account
              </p>
              <h2 className="text-base font-bold text-white truncate">
                {loading ? "Loading..." : profile?.name || user?.username || "Profile"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open profile menu"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FBBF24] text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>

        {/* SHARED APPSIDEBAR: Desktop Sticky + Mobile Drawer */}
        <AppSidebar
          isOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          title={profile?.name || "My Account"}
          icon={User}
          desktopColSpan="lg:col-span-1"
          stickyTopOffset={130}
          customHeader={
            <div className="pb-4 border-b border-white/15 flex flex-col items-center text-center gap-2.5 shrink-0">
              <div className="w-16 h-16 rounded-full bg-white/15 text-[#FBBF24] flex items-center justify-center">
                <User className="w-8 h-8" />
              </div>
              {loading ? (
                <div className="h-5 w-32 rounded-lg bg-white/15 animate-pulse" />
              ) : (
                <h2 className="text-lg font-bold text-[#FBBF24] break-words">
                  {profile?.name || user?.username || "My Account"}
                </h2>
              )}
            </div>
          }
          footer={
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/", { replace: true });
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-semibold text-rose-300 hover:text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Logout</span>
            </button>
          }
        >
          <nav className="space-y-1" aria-label="Profile navigation">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              if (item.type === "link") {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15.5px] sm:text-base font-semibold text-white/80 hover:bg-white/5 hover:text-[#FBBF24] transition-all"
                  >
                    <Icon className="w-5 h-5 text-white/70 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchParams(item.id === "profile" ? {} : { tab: item.id }, { replace: true });
                    setError(null);
                    setStatusMessage(null);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15.5px] sm:text-base font-semibold transition-all cursor-pointer text-left ${
                    isActive
                      ? "bg-white/10 text-[#FBBF24] font-bold border-l-[3px] border-[#FBBF24]"
                      : "text-white/80 hover:bg-white/5 hover:text-[#FBBF24]"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      isActive ? "text-[#FBBF24]" : "text-white/70"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </AppSidebar>

        {/* RIGHT CONTENT AREA */}
        <section className="min-w-0 space-y-6">
          {statusMessage && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-base font-semibold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-base font-semibold">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="py-16 flex items-center justify-center gap-3 text-neutral-800 text-base sm:text-lg font-semibold">
              <Loader2 className="w-6 h-6 animate-spin text-[#c4a574]" />
              <span>Loading user info...</span>
            </div>
          ) : activeTab === "profile" ? (
            /* VIEW PROFILE: No wrapper card — rendered cleanly directly on page background */
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#c4a574]/35">
                <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 font-display">
                  My Profile
                </h1>
                <p className="text-base text-slate-600 mt-1">
                  Your account details
                </p>
              </div>

              <div className="divide-y divide-[#c4a574]/30">
                {infoItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="py-5 flex items-start gap-4"
                    >
                      <Icon className="w-5 h-5 text-[#c4a574] shrink-0 mt-1" />
                      <div className="min-w-0">
                        <span className="text-sm sm:text-base font-medium text-slate-600 block">
                          {item.label}
                        </span>
                        <span className="text-lg sm:text-xl font-semibold text-neutral-900 break-words mt-0.5 block">
                          {item.value}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : activeTab === "orders" ? (
            /* ORDERS TAB: Paginated user orders */
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#c4a574]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 font-display">
                    My Orders
                  </h1>
                  <p className="text-base text-slate-600 mt-1">
                    {ordersData
                      ? `Showing ${ordersData.content.length} of ${ordersData.totalElements} order(s)`
                      : "Your submitted product orders"}
                  </p>
                </div>
              </div>

              {ordersLoading ? (
                <div className="py-16 flex items-center justify-center gap-3 text-neutral-800 text-base sm:text-lg font-semibold">
                  <Loader2 className="w-6 h-6 animate-spin text-[#c4a574]" />
                  <span>Loading your orders...</span>
                </div>
              ) : ordersError ? (
                <div className="p-6 rounded-2xl bg-white border border-rose-200 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
                  <p className="text-base font-semibold text-slate-800">{ordersError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrdersLoading(true);
                      setOrdersError(null);
                      fetchMyOrders({ page: ordersPage, force: true })
                        .then((d) => setOrdersData(d))
                        .catch((err) => setOrdersError(err?.response?.data?.message || err?.message || "Failed to load orders."))
                        .finally(() => setOrdersLoading(false));
                    }}
                    className="px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-sm sm:text-base font-semibold hover:bg-[#c4a574] transition-colors cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : !ordersData || ordersData.content.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#c4a574]/35 text-center space-y-4">
                  <ShoppingBag className="w-10 h-10 text-[#c4a574] mx-auto" />
                  <h2 className="text-xl font-bold text-neutral-900">No Orders Yet</h2>
                  <p className="text-base text-slate-600 max-w-md mx-auto">
                    Add products to your cart and place an order to track them here.
                  </p>
                  <Link
                    to="/products"
                    className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-neutral-900 text-white text-base font-semibold hover:bg-[#c4a574] transition-colors"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {ordersData.content.map((order) => (
                    <div
                      key={order.orderId}
                      className="bg-white rounded-2xl border border-[#c4a574]/35 p-5 sm:p-6 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-slate-500 block">Order ID</span>
                          <span className="text-base font-bold font-mono text-neutral-900 break-all">
                            {order.orderId}
                          </span>
                        </div>
                        <span className="text-sm sm:text-base font-medium text-slate-600 shrink-0">
                          {formatOrderDate(order.createdAt)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-base">
                        <div>
                          <span className="text-sm font-medium text-slate-500 block">Customer</span>
                          <span className="font-semibold text-neutral-900">{order.customerName || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-slate-500 block">Phone</span>
                          <span className="font-semibold text-neutral-900">{order.phone || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-slate-500 block">Products</span>
                          <span className="font-semibold text-neutral-900">
                            {Array.isArray(order.productIds) ? order.productIds.length : 0} item(s)
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Page-wise Pagination */}
                  {ordersData.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setOrdersPage((p) => Math.max(0, p - 1))}
                        disabled={ordersPage === 0}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm sm:text-base font-semibold text-neutral-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      <span className="text-sm sm:text-base font-semibold text-neutral-800">
                        Page {ordersData.page + 1} of {ordersData.totalPages}
                      </span>

                      <button
                        type="button"
                        onClick={() => setOrdersPage((p) => p + 1)}
                        disabled={!ordersData.hasNext && ordersPage + 1 >= ordersData.totalPages}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm sm:text-base font-semibold text-neutral-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* SETTINGS TAB: Edit Profile & Delete Account */
            <div className="space-y-8">
              <div className="pb-4 border-b border-[#c4a574]/35">
                <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 font-display">
                  Settings
                </h1>
                <p className="text-base text-slate-600 mt-1">
                  Update your profile or manage your account
                </p>
              </div>

              {isAdmin ? (
                <div className="flex items-start gap-3 p-5 rounded-xl bg-[#efe4d2]/60 border border-[#c4a574]/45 text-neutral-900 text-base font-medium">
                  <ShieldCheck className="w-5 h-5 text-[#c4a574] shrink-0 mt-0.5" />
                  <span>
                    Administrator accounts are protected and cannot be updated or deleted.
                  </span>
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleUpdate}
                    className="bg-white rounded-2xl border border-[#c4a574]/35 p-6 sm:p-8 space-y-5"
                  >
                    <h2 className="text-lg sm:text-xl font-bold text-neutral-900 font-display pb-3 border-b border-slate-200">
                      Edit Profile
                    </h2>

                    <div>
                      <label className="block text-base font-semibold text-neutral-900 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-neutral-900 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phoneNum}
                        onChange={(e) => setPhoneNum(e.target.value)}
                        placeholder="Enter phone number"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-neutral-900 mb-2">
                        Address
                      </label>
                      <textarea
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Enter your address"
                        className={inputClass}
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={saving || deleting}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 text-white hover:bg-[#c4a574] disabled:opacity-50 text-base font-bold transition cursor-pointer"
                      >
                        {saving ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Save className="w-5 h-5" />
                        )}
                        <span>{saving ? "Saving..." : "Update Profile"}</span>
                      </button>
                    </div>
                  </form>

                  <div className="bg-white rounded-2xl border border-rose-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-rose-700 font-display">
                        Delete Account
                      </h2>
                      <p className="text-base text-slate-600 mt-1">
                        Permanently remove your account and all associated data.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      disabled={saving || deleting}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 text-base font-bold transition cursor-pointer shrink-0"
                    >
                      {deleting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Trash2 className="w-5 h-5" />
                      )}
                      <span>{deleting ? "Deleting..." : "Delete Account"}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
