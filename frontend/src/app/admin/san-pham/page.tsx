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
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  SlidersHorizontal,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

// Dữ liệu ban đầu đảm bảo không trùng lặp ID
const ALL_MOCK_RAW = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];
const INITIAL_PRODUCTS: Product[] = Array.from(
  new Map(ALL_MOCK_RAW.map((p) => [p.id, p])).values()
);

const BRANDS = ["Dell", "HP", "Lenovo", "Asus", "Acer", "MSI", "Apple"];

const CATEGORIES = [
  { id: 101, name: "Laptop Mới" },
  { id: 102, name: "Laptop Gaming" },
  { id: 103, name: "Laptop Văn phòng" },
  { id: 104, name: "Laptop Đồ họa" },
  { id: 105, name: "Laptop Mỏng nhẹ" },
];

const PRESET_IMAGES = [
  { label: "Dell 15", url: "/images/products/dell-15.svg" },
  { label: "HP 15", url: "/images/products/hp-15.svg" },
  { label: "Lenovo IdeaPad", url: "/images/products/lenovo-ideapad.svg" },
  { label: "Lenovo LOQ", url: "/images/products/lenovo-loq.svg" },
  { label: "Acer Nitro V", url: "/images/products/acer-nitro-v.jpg" },
  { label: "Asus Vivobook", url: "/images/products/asus-vivobook.svg" },
  { label: "MSI Modern", url: "/images/products/msi-modern.svg" },
];

interface ProductFormData {
  id?: number;
  name: string;
  brand: string;
  categoryId: number;
  originalPrice: number;
  price: number;
  stock: number;
  description: string;
  imageUrl: string;
  cpu: string;
  ram: string;
  storage: string;
  screen: string;
  gpu: string;
}

const EMPTY_FORM: ProductFormData = {
  name: "",
  brand: "Dell",
  categoryId: 103,
  originalPrice: 18000000,
  price: 16500000,
  stock: 10,
  description: "",
  imageUrl: "/images/products/dell-15.svg",
  cpu: "Intel Core i5-1334U",
  ram: "16GB DDR4",
  storage: "512GB SSD NVMe",
  screen: "15.6 inch FHD IPS",
  gpu: "Intel Iris Xe",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [search, setSearch] = useState("");
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete Confirm Modal State
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories", {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data && Array.isArray(json.data)) {
          const allSubs: { id: number; name: string }[] = [];
          json.data.forEach((p: any) => {
            if (p.categories) {
              p.categories.forEach((sub: any) => {
                allSubs.push({ id: sub.id, name: `${sub.name} (${p.name})` });
              });
            }
          });
          if (allSubs.length > 0) {
            setCategories(allSubs);
          }
        }
      }
    } catch {
      // Fallback CATEGORIES giữ nguyên
    }
  };

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchProducts = async () => {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/products?size=100", {
        headers: getAuthHeaders(),
        credentials: "include",
      });
      if (res.status === 401 || res.status === 403) {
        setAuthError(
          "Bạn chưa đăng nhập bằng tài khoản Quản trị viên (ADMIN) hoặc phiên đăng nhập đã hết hạn. Vui lòng đăng nhập tài khoản admin@laptop88.vn để thao tác CSDL thật."
        );
        setLoading(false);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data?.items?.length > 0) {
          // Khử trùng lặp ID triệt để bằng Map
          const uniqueMap = new Map<number, Product>();
          data.data.items.forEach((p: Product) => {
            uniqueMap.set(p.id, p);
          });
          setProducts(Array.from(uniqueMap.values()));
        }
      }
    } catch {
      // Giữ dữ liệu hiện tại
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setFormData(EMPTY_FORM);
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    const getSpec = (key: string) => {
      if (!p.specs) return "";
      const found = Object.keys(p.specs).find(
        (k) => k.toLowerCase() === key.toLowerCase()
      );
      return found ? (p.specs as Record<string, string | undefined>)[found] || "" : "";
    };

    setFormData({
      id: p.id,
      name: p.name,
      brand: p.brand || "Dell",
      categoryId: p.categoryId || 103,
      originalPrice: p.originalPrice || p.price,
      price: p.price,
      stock: p.stock,
      description: p.description || "",
      imageUrl: p.images?.[0] || "/images/products/dell-15.svg",
      cpu: getSpec("cpu"),
      ram: getSpec("ram"),
      storage: getSpec("storage"),
      screen: getSpec("screen"),
      gpu: getSpec("gpu"),
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError("Vui lòng nhập tên sản phẩm");
      return;
    }
    if (formData.price <= 0 || formData.originalPrice <= 0) {
      setFormError("Giá bán và giá gốc phải lớn hơn 0");
      return;
    }
    if (formData.stock < 0) {
      setFormError("Số lượng tồn kho không thể âm");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    // Chuẩn bị danh sách specs đúng cấu trúc SpecItem của Spring Boot
    const specsArray = [
      { name: "cpu", value: formData.cpu, valueNumber: null },
      { name: "ram", value: formData.ram, valueNumber: null },
      { name: "storage", value: formData.storage, valueNumber: null },
      { name: "screen", value: formData.screen, valueNumber: null },
      { name: "gpu", value: formData.gpu, valueNumber: null },
    ].filter((s) => Boolean(s.value));

    const payload = {
      name: formData.name.trim(),
      brand: formData.brand,
      categoryId: formData.categoryId,
      originalPrice: formData.originalPrice,
      price: formData.price,
      stock: formData.stock,
      description: formData.description.trim(),
      status: "ACTIVE",
      images: [formData.imageUrl || "/images/products/dell-15.svg"],
      specs: specsArray,
    };

    try {
      const isEdit = Boolean(formData.id);
      const url = isEdit
        ? `/api/admin/products/${formData.id}`
        : "/api/admin/products";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const resData = await res.json();

      if (res.ok && resData?.success) {
        // Lưu thành công vào MySQL CSDL thật
        setIsModalOpen(false);
        alert(isEdit ? "Cập nhật sản phẩm thành công vào hệ thống!" : "Thêm sản phẩm mới thành công vào hệ thống!");
        if (resData.data) {
          const newOrUpdated = resData.data;
          setProducts((prev) => {
            const map = new Map<number, Product>();
            if (!isEdit) {
              map.set(newOrUpdated.id, newOrUpdated);
            }
            prev.forEach((p) => {
              if (p.id === newOrUpdated.id) {
                map.set(p.id, isEdit ? newOrUpdated : p);
              } else {
                map.set(p.id, p);
              }
            });
            if (isEdit) {
              map.set(newOrUpdated.id, newOrUpdated);
            }
            return Array.from(map.values());
          });
        }
        // Tải lại danh sách chuẩn xác 100% từ database
        await fetchProducts();
      } else {
        // Xử lý báo lỗi trung thực, KHÔNG giả tạo mock data
        if (res.status === 401 || res.status === 403) {
          const err = "Lỗi 403: Phiên làm việc đã hết hạn hoặc bạn chưa đăng nhập tài khoản Quản trị viên (admin@laptop88.vn)!";
          setFormError(err);
          alert(err);
        } else {
          const errMsg =
            resData?.message ||
            resData?.error?.message ||
            "Máy chủ Spring Boot từ chối yêu cầu lưu sản phẩm.";
          const details = resData?.error?.details?.join(", ");
          const fullErr = details ? `${errMsg}: ${details}` : errMsg;
          setFormError(fullErr);
          alert(fullErr);
        }
      }
    } catch {
      const err = "Không thể kết nối đến máy chủ Backend Spring Boot (cổng 8080). Vui lòng kiểm tra dịch vụ backend đang chạy!";
      setFormError(err);
      alert(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/products/${deletingProduct.id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (res.ok) {
        setDeletingProduct(null);
        await fetchProducts();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message || "Không thể xóa sản phẩm. Vui lòng kiểm tra quyền Admin.");
        setDeletingProduct(null);
      }
    } catch {
      alert("Lỗi kết nối khi gửi yêu cầu xóa sản phẩm.");
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleStatus = async (id: number) => {
    const currentProd = products.find((p) => p.id === id);
    if (!currentProd) return;
    const newStatus = currentProd.status === "ACTIVE" ? "HIDDEN" : "ACTIVE";

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );

    try {
      const res = await fetch(`/api/admin/products/${id}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        // Revert nếu lỗi
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: currentProd.status } : p))
        );
      }
    } catch {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: currentProd.status } : p))
      );
    }
  };

  const startEditStock = (p: Product) => {
    setEditingStockId(p.id);
    setTempStock(p.stock);
  };

  const saveStock = async (id: number) => {
    const current = products.find((p) => p.id === id);
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: tempStock } : p))
    );
    setEditingStockId(null);

    try {
      const res = await fetch(`/api/admin/products/${id}/stock`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ stock: tempStock }),
      });
      if (!res.ok && current) {
        // Revert nếu lỗi
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, stock: current.stock } : p))
        );
      }
    } catch {
      if (current) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, stock: current.stock } : p))
        );
      }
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
            Thêm sản phẩm mới, chỉnh sửa thông số, điều chỉnh tồn kho và bật/tắt hiển thị trong CSDL
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors"
            title="Đồng bộ lại CSDL"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
            <span>Tải lại</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold cursor-pointer transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm sản phẩm mới</span>
          </button>
        </div>
      </div>

      {/* Auth Warning if not logged in as Admin */}
      {authError && (
        <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">
            <span className="font-bold">Cảnh báo quyền quản trị: </span>
            {authError}
          </div>
        </div>
      )}

      {/* Filter / Search Bar */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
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

        <div className="text-xs text-gray-500 flex items-center gap-3">
          <span>
            Tổng số: <strong className="text-gray-900">{filtered.length}</strong> sản phẩm
          </span>
          <span className="text-gray-300">|</span>
          <span>
            Đang hiển thị:{" "}
            <strong className="text-green-600">
              {filtered.filter((p) => p.status === "ACTIVE").length}
            </strong>
          </span>
          <span className="text-gray-300">|</span>
          <span>
            Đang ẩn:{" "}
            <strong className="text-gray-500">
              {filtered.filter((p) => p.status === "HIDDEN").length}
            </strong>
          </span>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Ảnh</th>
                <th className="py-3 px-4">Tên sản phẩm & Cấu hình</th>
                <th className="py-3 px-4">Hãng</th>
                <th className="py-3 px-4">Giá bán</th>
                <th className="py-3 px-4">Tồn kho</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    {loading ? "Đang tải dữ liệu từ CSDL..." : "Không tìm thấy sản phẩm nào"}
                  </td>
                </tr>
              ) : (
                filtered.map((product, index) => {
                  const isEditing = editingStockId === product.id;
                  const isHidden = product.status === "HIDDEN";

                  return (
                    <tr
                      key={`admin-prod-${product.id}-${index}`}
                      className={`hover:bg-gray-50/70 transition-colors ${
                        isHidden ? "opacity-60 bg-gray-50/30" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="w-12 h-10 bg-gray-50 border border-gray-200 rounded flex items-center justify-center overflow-hidden p-0.5 shrink-0">
                          {product.images && product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Package className="w-4 h-4 text-gray-300" />
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-semibold text-gray-900 truncate">
                          {product.name}
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5 truncate">
                          {product.specs?.cpu || "CPU"} • {product.specs?.ram || "RAM"} • {product.specs?.gpu || "GPU"}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-gray-700">
                        <span className="px-2 py-0.5 rounded bg-gray-100 font-medium">
                          {product.brand}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-red-600">
                          {formatPrice(product.price)}
                        </div>
                        {product.originalPrice > product.price && (
                          <div className="text-[10px] text-gray-400 line-through">
                            {formatPrice(product.originalPrice)}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              value={tempStock}
                              onChange={(e) =>
                                setTempStock(parseInt(e.target.value) || 0)
                              }
                              className="w-16 h-7 px-2 border border-red-500 rounded text-xs font-semibold focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={() => saveStock(product.id)}
                              className="p-1 bg-green-600 text-white rounded hover:bg-green-700 cursor-pointer"
                              title="Lưu tồn kho"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEditStock(product)}
                            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-gray-100 font-medium text-gray-900 cursor-pointer"
                            title="Nhấn để sửa nhanh tồn kho"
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
                          {/* Edit Full Product */}
                          <button
                            onClick={() => handleOpenEditModal(product)}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                            title="Sửa thông tin chi tiết"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Status */}
                          <button
                            onClick={() => toggleStatus(product.id)}
                            className={`p-1.5 rounded transition-colors cursor-pointer ${
                              isHidden
                                ? "text-gray-400 hover:text-green-600 hover:bg-green-50"
                                : "text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                            }`}
                            title={isHidden ? "Hiện lại sản phẩm" : "Ẩn sản phẩm"}
                          >
                            {isHidden ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Delete Product */}
                          <button
                            onClick={() => setDeletingProduct(product)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="Xóa sản phẩm"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create / Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-md max-w-2xl w-full border border-gray-200 shadow-xl overflow-hidden my-8">
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900">
                {formData.id ? "Chỉnh sửa thông tin sản phẩm" : "Thêm sản phẩm laptop mới vào CSDL"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmitForm} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2.5 rounded-md flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Basic Info */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-1 border-b border-gray-100">
                  1. Thông tin chung
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Tên sản phẩm <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ví dụ: Lenovo LOQ 15IRH11E hoặc Dell 15 DC15250"
                    className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Thương hiệu <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      className="w-full h-8 px-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600 bg-white"
                    >
                      {BRANDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Phân khúc danh mục <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) =>
                        setFormData({ ...formData, categoryId: Number(e.target.value) })
                      }
                      className="w-full h-8 px-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600 bg-white"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Giá niêm yết (VNĐ) <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="any"
                      value={formData.originalPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, originalPrice: Number(e.target.value) })
                      }
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Giá bán khuyến mãi (VNĐ) <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="any"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: Number(e.target.value) })
                      }
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600 font-bold text-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Số lượng tồn kho <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData({ ...formData, stock: Number(e.target.value) })
                      }
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>
              </div>

              {/* Image Selection */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-1 border-b border-gray-100 flex items-center justify-between">
                  <span>2. Hình ảnh sản phẩm</span>
                  <span className="text-[11px] font-normal text-gray-500">
                    Chọn ảnh SVG chuẩn hoặc nhập đường dẫn ảnh
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img.url}
                      onClick={() => setFormData({ ...formData, imageUrl: img.url })}
                      className={`p-1.5 border rounded flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        formData.imageUrl === img.url
                          ? "border-red-600 bg-red-50/30"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="w-12 h-8 flex items-center justify-center overflow-hidden">
                        <img src={img.url} alt={img.label} className="w-full h-full object-contain" />
                      </div>
                      <span className="text-[10px] text-gray-700 truncate w-full text-center">
                        {img.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-2 flex items-center gap-3 p-2 bg-gray-50 border border-gray-200 rounded-md">
                  <div className="w-14 h-12 bg-white border border-gray-200 rounded flex items-center justify-center overflow-hidden shrink-0">
                    {formData.imageUrl ? (
                      <img
                        src={formData.imageUrl}
                        alt="Xem trước ảnh"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="block text-[11px] font-semibold text-gray-700 mb-0.5">
                      Đường dẫn file ảnh sản phẩm:
                    </label>
                    <input
                      type="text"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="Ví dụ: /images/products/acer-nitro-v-15.png hoặc link online"
                      className="w-full h-7.5 px-2.5 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:border-red-600 font-mono text-gray-700"
                    />
                  </div>
                </div>
              </div>

              {/* Hardware Specs */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-1 border-b border-gray-100">
                  3. Cấu hình phần cứng (Thông số kỹ thuật)
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Bộ vi xử lý (CPU)
                    </label>
                    <input
                      type="text"
                      value={formData.cpu}
                      onChange={(e) => setFormData({ ...formData, cpu: e.target.value })}
                      placeholder="VD: Intel Core i5-13500H hoặc AMD Ryzen 7"
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Bộ nhớ trong (RAM)
                    </label>
                    <input
                      type="text"
                      value={formData.ram}
                      onChange={(e) => setFormData({ ...formData, ram: e.target.value })}
                      placeholder="VD: 16GB DDR5 5200MHz"
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Ổ cứng lưu trữ (SSD)
                    </label>
                    <input
                      type="text"
                      value={formData.storage}
                      onChange={(e) => setFormData({ ...formData, storage: e.target.value })}
                      placeholder="VD: 512GB SSD NVMe PCIe"
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Card đồ họa (GPU)
                    </label>
                    <input
                      type="text"
                      value={formData.gpu}
                      onChange={(e) => setFormData({ ...formData, gpu: e.target.value })}
                      placeholder="VD: NVIDIA GeForce RTX 4050 6GB"
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Màn hình hiển thị
                    </label>
                    <input
                      type="text"
                      value={formData.screen}
                      onChange={(e) => setFormData({ ...formData, screen: e.target.value })}
                      placeholder="VD: 15.6 inch FHD 144Hz IPS 100% sRGB"
                      className="w-full h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1 pt-2">
                <label className="block text-xs font-semibold text-gray-700">
                  Mô tả sản phẩm & Đặc điểm nổi bật
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Nhập thông tin giới thiệu, các ưu điểm của sản phẩm..."
                  className="w-full p-2.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                />
              </div>

              {/* Footer Form Actions */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
                <div className="text-xs text-red-600 font-semibold truncate">
                  {formError && (
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {formError}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isSubmitting
                      ? "Đang lưu CSDL..."
                      : formData.id
                      ? "Cập nhật sản phẩm"
                      : "Lưu sản phẩm mới"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md max-w-sm w-full p-5 border border-gray-200 shadow-xl space-y-4 animate-in fade-in">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Xác nhận xóa sản phẩm?
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Bạn có chắc chắn muốn xóa sản phẩm{" "}
                  <strong className="text-gray-900">{deletingProduct.name}</strong>?
                  Sản phẩm sẽ bị chuyển trạng thái ẩn trong CSDL.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setDeletingProduct(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteProduct}
                disabled={isDeleting}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors cursor-pointer"
              >
                {isDeleting ? "Đang xóa..." : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
