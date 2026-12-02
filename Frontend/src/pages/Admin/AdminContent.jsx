// src/pages/Admin/AdminContent.jsx
import React from "react";
import { useParams } from "react-router-dom";
import { ADMIN_NAV_CONFIG } from "./adminNavConfig";
import ProductAdminView from "./products/ProductAdminView";
import BlogAdminView from "./blogs/BlogAdminView";
import UserAdminView from "./users/UserAdminView";
import OrderAdminView from "./orders/OrderAdminView";

export default function AdminContent() {
  const { section: sectionParam } = useParams();

  const activeSection =
    ADMIN_NAV_CONFIG.find((s) => s.id === sectionParam) ||
    ADMIN_NAV_CONFIG.find((s) => s.id === "products") ||
    ADMIN_NAV_CONFIG[0];

  if (activeSection.id === "blogs") {
    return <BlogAdminView />;
  }

  if (activeSection.id === "users") {
    return <UserAdminView />;
  }

  if (activeSection.id === "orders") {
    return <OrderAdminView />;
  }

  return <ProductAdminView />;
}
