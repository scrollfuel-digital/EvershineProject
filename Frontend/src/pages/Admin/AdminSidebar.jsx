// src/pages/Admin/AdminSidebar.jsx
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Users,
  Package,
  BookOpen,
  ShoppingBag,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Layers,
} from "lucide-react";
import AppSidebar from "../../components/ui/AppSidebar";
import { ADMIN_NAV_CONFIG } from "./adminNavConfig";

function renderSectionIcon(iconName, className = "w-5 h-5") {
  switch (iconName) {
    case "Users":
      return <Users className={className} />;
    case "Package":
      return <Package className={className} />;
    case "BookOpen":
      return <BookOpen className={className} />;
    case "ShoppingBag":
      return <ShoppingBag className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export default function AdminSidebar({ isMobileOpen = false, onCloseMobile = () => {} }) {
  const location = useLocation();

  const pathParts = location.pathname.split("/").filter(Boolean);
  const currentSectionId = pathParts[1] || "products";
  const currentSubId = pathParts[2] || (currentSectionId === "products" ? "overview" : "");

  const [expandedSection, setExpandedSection] = useState(currentSectionId);

  useEffect(() => {
    if (currentSectionId) {
      setExpandedSection(currentSectionId);
    }
  }, [currentSectionId]);

  const handleToggleSection = (sectionId) => {
    setExpandedSection((prev) => (prev === sectionId ? null : sectionId));
  };

  const footerLink = (
    <Link
      to="/"
      onClick={onCloseMobile}
      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-white/85 hover:text-[#FBBF24] hover:bg-white/10 transition-colors"
    >
      <span className="flex items-center gap-2">
        <ExternalLink className="w-4 h-4 text-[#FBBF24]" />
        Back to Public Site
      </span>
      <span className="text-xs text-white/60">Exit</span>
    </Link>
  );

  return (
    <AppSidebar
      isOpen={isMobileOpen}
      onClose={onCloseMobile}
      title="Admin Navigation"
      icon={Layers}
      desktopColSpan="lg:w-72 shrink-0 lg:ml-6 lg:my-6"
      stickyTopOffset={130}
      footer={footerLink}
    >
      <div className="space-y-1.5 select-none">
        {ADMIN_NAV_CONFIG.map((section) => {
          const isExpanded = expandedSection === section.id;
          const isSectionActive = currentSectionId === section.id;

          return (
            <div key={section.id} className="rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => handleToggleSection(section.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm sm:text-[15px] font-semibold transition-all cursor-pointer ${
                  isSectionActive
                    ? "bg-white/10 text-[#FBBF24] font-bold border-l-[3px] border-[#FBBF24]"
                    : "text-white/85 hover:bg-white/5 hover:text-[#FBBF24]"
                }`}
                aria-expanded={isExpanded}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 transition-colors ${
                      isSectionActive ? "text-[#FBBF24]" : "text-white/70"
                    }`}
                  >
                    {renderSectionIcon(section.iconName, "w-5 h-5")}
                  </span>
                  <span className="truncate">{section.label}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {section.subItems && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-white/10 text-white/90 font-medium">
                      {section.subItems.length}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-white/70 transition-transform duration-200 ${
                      isExpanded ? "rotate-180 text-[#FBBF24]" : ""
                    }`}
                  />
                </div>
              </button>

              {isExpanded && (
                <div className="pl-3 pr-1 py-1.5 space-y-1 border-l border-white/15 ml-4 my-1">
                  {section.subItems.map((sub) => {
                    const isSubActive =
                      isSectionActive &&
                      (currentSubId === sub.id || (!currentSubId && sub === section.subItems[0]));

                    return (
                      <Link
                        key={sub.id}
                        to={`/admin/${section.id}/${sub.id}`}
                        onClick={onCloseMobile}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                          isSubActive
                            ? "bg-white/15 text-[#FBBF24] font-semibold"
                            : "text-white/75 hover:text-[#FBBF24] hover:bg-white/5"
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                        {isSubActive && (
                          <ChevronRight className="w-4 h-4 text-[#FBBF24] shrink-0 ml-1" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AppSidebar>
  );
}
