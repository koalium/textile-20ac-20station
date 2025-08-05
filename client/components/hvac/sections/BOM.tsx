import React from "react";
import { Block } from "../shared/Block";
import {
  ListBulletIcon,
  DocumentChartBarIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
} from "@heroicons/react/24/outline";

export function BOM() {
  const mockItems = [
    {
      id: 1,
      component: "LUWA Fan F-1120A",
      quantity: 2,
      unit: "pcs",
      unitPrice: 2500,
      category: "Fans & Motors",
    },
    {
      id: 2,
      component: "Supply Duct 1.2m Circular",
      quantity: 50,
      unit: "m",
      unitPrice: 85,
      category: "Ductwork",
    },
    {
      id: 3,
      component: "Return Duct 1.2x1.8m Rect",
      quantity: 30,
      unit: "m",
      unitPrice: 120,
      category: "Ductwork",
    },
    {
      id: 4,
      component: "Rotary Filter Assembly",
      quantity: 1,
      unit: "set",
      unitPrice: 4500,
      category: "Filtration",
    },
    {
      id: 5,
      component: "Air Washer System",
      quantity: 1,
      unit: "set",
      unitPrice: 8500,
      category: "Air Treatment",
    },
    {
      id: 6,
      component: "Damper Assembly",
      quantity: 6,
      unit: "pcs",
      unitPrice: 450,
      category: "Controls",
    },
  ];

  const totalCost = mockItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const categories = [...new Set(mockItems.map((item) => item.category))];

  return (
    <div className="space-y-8">
      {/* Enhanced page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <ListBulletIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Bill of Materials
            </h1>
            <p className="text-xl text-indigo-100 font-medium">
              Comprehensive component list and cost analysis for your HVAC
              system
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-indigo-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Step 12 of 17</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>Cost Analysis Phase</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200 shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
              <ClipboardDocumentListIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {mockItems.length}
              </div>
              <div className="text-sm text-blue-500">Total Items</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200 shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
              <CurrencyDollarIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                ${totalCost.toLocaleString()}
              </div>
              <div className="text-sm text-green-500">Total Cost</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-2xl border border-orange-200 shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
              <DocumentChartBarIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {categories.length}
              </div>
              <div className="text-sm text-orange-500">Categories</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-200 shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
              <ShoppingCartIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">Ready</div>
              <div className="text-sm text-purple-500">Status</div>
            </div>
          </div>
        </div>
      </div>

      <Block
        title="Component List & Pricing"
        defaultExpanded
        gradient="from-indigo-50 via-purple-50 to-pink-50"
        icon={ClipboardDocumentListIcon}
      >
        <div className="space-y-6">
          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200">
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <PlusIcon className="w-4 h-4" />
              Add Item
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <ArrowDownTrayIcon className="w-4 h-4" />
              Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              <PrinterIcon className="w-4 h-4" />
              Print
            </button>
            <div className="flex-1"></div>
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search components..."
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* BOM Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-700 to-slate-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">
                      Component
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">
                      Category
                    </th>
                    <th className="px-6 py-4 text-center font-semibold">
                      Quantity
                    </th>
                    <th className="px-6 py-4 text-center font-semibold">
                      Unit
                    </th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Unit Price
                    </th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {mockItems.map((item, index) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 transition-colors"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-800">
                          {item.component}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-medium">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 text-center text-slate-600">
                        {item.unit}
                      </td>
                      <td className="px-6 py-4 text-right font-medium">
                        ${item.unitPrice.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-green-600">
                        ${(item.quantity * item.unitPrice).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gradient-to-r from-slate-100 to-gray-100">
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-4 text-right font-bold text-slate-800"
                    >
                      Total Project Cost:
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-2xl text-green-600">
                      ${totalCost.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Category breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((category, index) => {
              const categoryItems = mockItems.filter(
                (item) => item.category === category,
              );
              const categoryTotal = categoryItems.reduce(
                (sum, item) => sum + item.quantity * item.unitPrice,
                0,
              );
              const percentage = ((categoryTotal / totalCost) * 100).toFixed(1);

              return (
                <div
                  key={category}
                  className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl border border-slate-200 shadow-lg"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <h4 className="font-semibold text-slate-800 mb-3">
                    {category}
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Items:</span>
                      <span className="font-medium">
                        {categoryItems.length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Cost:</span>
                      <span className="font-medium text-green-600">
                        ${categoryTotal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Share:</span>
                      <span className="font-medium">{percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 mt-3">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Block>

      {/* Progress indicator */}
      <div className="mt-12 p-6 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-600">
            Project Cost Analysis
          </span>
          <span className="text-sm text-slate-500">Step 12 of 17</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full w-12/17 transition-all duration-500"></div>
        </div>
        <div className="mt-3 text-xs text-slate-500 text-center">
          BOM analysis complete • Ready for technical drawings
        </div>
      </div>
    </div>
  );
}
