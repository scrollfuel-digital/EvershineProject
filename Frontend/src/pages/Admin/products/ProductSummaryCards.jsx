// src/pages/Admin/products/ProductSummaryCards.jsx
import React from "react";
import { Package, CheckCircle2, Ban, Building2, Layers, Award, Hash } from "lucide-react";

function sumProductCounts(list) {
  return (Array.isArray(list) ? list : []).reduce(
    (sum, item) => sum + (Number(item?.productCount) || 0),
    0
  );
}

export default function ProductSummaryCards({ data }) {
  const inventoryCards = [
    { label: "Total Products", value: data?.totalProducts ?? 0, icon: Package },
    { label: "Active Products", value: data?.activeProducts ?? 0, icon: CheckCircle2 },
    { label: "Unavailable Products", value: data?.unavailableProducts ?? 0, icon: Ban },
  ];

  const attributeCards = [
    {
      id: "brands",
      title: "Brands",
      icon: Building2,
      count: Array.isArray(data?.brands) ? data.brands.length : 0,
      products: sumProductCounts(data?.brands),
    },
    {
      id: "sub-brands",
      title: "Sub-Brands",
      icon: Layers,
      count: Array.isArray(data?.subBrands) ? data.subBrands.length : 0,
      products: sumProductCounts(data?.subBrands),
    },
    {
      id: "grades",
      title: "Grades",
      icon: Award,
      count: Array.isArray(data?.grades) ? data.grades.length : 0,
      products: sumProductCounts(data?.grades),
    },
    {
      id: "sub-grades",
      title: "Sub-Grades",
      icon: Hash,
      count: Array.isArray(data?.subGrades) ? data.subGrades.length : 0,
      products: sumProductCounts(data?.subGrades),
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Product Inventory Stats (matches UserAdminView) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {inventoryCards.map((card) => {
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

      {/* Catalogue Attributes Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {attributeCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white rounded-2xl border border-[#c4a574]/35 p-6 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm sm:text-base font-semibold text-neutral-700">
                  {card.title}
                </span>
                <Icon className="w-5 h-5 text-[#c4a574]" />
              </div>
              <div className="flex items-baseline justify-between gap-2 mt-1">
                <span className="text-3xl sm:text-4xl font-bold text-neutral-900 font-display">
                  {card.count}
                </span>
                <span className="text-sm text-slate-600">
                  <strong className="font-semibold text-neutral-900">{card.products}</strong> products
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
