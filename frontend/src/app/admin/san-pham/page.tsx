"use client";

import { useState, useEffect } from "react";
import { HOT_PRODUCTS, STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";
import {
  Search,
  Plus,
  Eye,
  EyeOff,
  Check,
  Package,
} from "lucide-react";

const INITIAL_PRODUCTS = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);

  useEffect(() => {
    fetch("/api/admin/products?size=50")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          setProducts(data.data.items);
        }
      })
      .catch(() => {});
  }, []);

  const toggleStatus = async (id: number) => {
    const currentProd = products.find((p) => p.id === id);
    if (!currentProd) return;
    const newStatus = currentProd.status === "ACTIVE" ? "HIDDEN" : "ACTIVE";

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );

    try {
      await fetch(`/api/admin/products/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch {
      // Revert if error
    }
  };

  const startEditStock = (p: Product) => {
    setEditingStockId(p.id);
    setTempStock(p.stock);
  };

  const saveStock = async (id: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: tempStock } : p))
    );
    setEditingStockId(null);

    try {
      await fetch(`/api/admin/products/${id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: tempStock }),
      });
    } catch {
      // ignore
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Quản lý sản phẩm & tồn kho
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Xem, sửa tồn kho trực tiếp và bật/tắt hiển thị sản phẩm trên storefront
          </p>
        </div>

        <button
          onClick={() => alert("Tính năng thêm sản phẩm: Điền đầy đủ thông tin vào popup hoặc form chi tiết")}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm sản phẩm</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên máy hoặc hãng..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
        </div>

        <div className="text-xs text-gray-500">
          Tổng số: <span className="font-bold text-gray-900">{filtered.length}</span> sản phẩm
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Ảnh</th>
                <th className="py-3 px-4">Tên sản phẩm</th>
                <th className="py-3 px-4">Hãng</th>
                <th className="py-3 px-4">Giá bán</th>
                <th className="py-3 px-4">Tồn kho (click để sửa)</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((product) => {
                const isEditing = editingStockId === product.id;
                const isHidden = product.status === "HIDDEN";

                return (
                  <tr
                    key={product.id}
                    className={`hover:bg-gray-50/70 transition-colors ${
                      isHidden ? "opacity-60 bg-gray-50/30" : ""
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="w-12 aspect-[4/3] bg-gray-100 border border-gray-200 rounded flex items-center justify-center text-[9px] text-gray-400">
                        SP
                      </div>
                    </td>

                    <td className="py-3 px-4 font-semibold text-gray-900 max-w-xs truncate">
                      {product.name}
                      <div className="text-[11px] font-normal text-gray-400 truncate">
                        Slug: {product.slug}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-gray-700">
                      <span className="px-2 py-0.5 rounded bg-gray-100 font-medium">
                        {product.brand}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-bold text-red-600">
                      {formatPrice(product.price)}
                    </td>

                    <td className="py-3 px-4">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            value={tempStock}
                            onChange={(e) => setTempStock(parseInt(e.target.value) || 0)}
                            className="w-16 h-7 px-2 border border-red-500 rounded text-xs font-semibold focus:outline-none"
                            autoFocus
                          />
                          <button
                            onClick={() => saveStock(product.id)}
                            className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                            title="Lưu"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEditStock(product)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-gray-100 font-medium text-gray-900"
                          title="Nhấn để sửa tồn kho"
                        >
                          <Package className="w-3.5 h-3.5 text-gray-400" />
                          <span>{product.stock} máy</span>
                        </button>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          isHidden
                            ? "bg-gray-100 text-gray-600"
                            : "bg-green-50 text-green-700 border border-green-200"
                        }`}
                      >
                        {isHidden ? "Đang ẩn" : "Hiển thị"}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => toggleStatus(product.id)}
                          className={`p-1.5 rounded transition-colors ${
                            isHidden
                              ? "text-gray-400 hover:text-green-600 hover:bg-green-50"
                              : "text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                          }`}
                          title={isHidden ? "Hiện lại sản phẩm" : "Ẩn sản phẩm"}
                        >
                          {isHidden ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
