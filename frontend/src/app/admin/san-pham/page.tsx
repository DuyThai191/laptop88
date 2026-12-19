"use client";

import { useState, useEffect, useMemo } from "react";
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
  Tag,
} from "lucide-react";
import {
  FieldErrors,
  FIELD_ERROR_CLASS,
  borderClass,
  blockNonDigitKeys,
  clearFieldError,
  compactErrors,
  focusFirstError,
  validateInteger,
  validateRequiredText,
} from "@/lib/validation";

const INITIAL_PRODUCTS: Product[] = [];

const DEFAULT_BRAND_SUGGESTIONS = [
  // Laptop & PC
  "Dell",
  "HP",
  "Lenovo",
  "Asus",
  "Acer",
  "MSI",
  "Apple",
  "Gigabyte",
  // Phụ kiện: Chuột, Bàn phím, Tai nghe
  "Logitech",
  "Razer",
  "Corsair",
  "DareU",
  "Akko",
  "Keychron",
  "SteelSeries",
  // Linh kiện PC
  "Kingston",
  "Samsung",
  "Intel",
  "AMD",
];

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

const COMMON_SPEC_SUGGESTIONS = [
  "CPU",
  "RAM",
  "Ổ cứng",
  "Card đồ họa",
  "Màn hình",
  "Cổng giao tiếp",
  "Bàn phím",
  "Audio",
  "Pin",
  "Trọng lượng",
  "Hệ điều hành",
];

interface ProductSpecItem {
  name: string;
  value: string;
}

interface ProductColorVariantItem {
  id?: number;
  name: string;
  stock: number;
}

interface ProductFormData {
  id?: number;
  name: string;
  brand: string;
  categoryId: number;
  originalPrice: number;
  price: number;
  stock: number;
  description: string;
  images: string[];
  colorVariants: ProductColorVariantItem[];
  specs: ProductSpecItem[];
}

const DEFAULT_SPECS: ProductSpecItem[] = [
  { name: "CPU", value: "Intel Core i5-1334U" },
  { name: "RAM", value: "16GB DDR4" },
  { name: "Ổ cứng", value: "512GB SSD NVMe" },
  { name: "Card đồ họa", value: "Intel Iris Xe" },
  { name: "Màn hình", value: "15.6 inch FHD IPS" },
  { name: "Cổng giao tiếp", value: "2x USB Type-A, 1x Type-C, 1x HDMI" },
  { name: "Bàn phím", value: "Bàn phím tiêu chuẩn có LED" },
  { name: "Pin", value: "3 cell 41Wh" },
  { name: "Trọng lượng", value: "1.65 kg" },
];

const EMPTY_FORM: ProductFormData = {
  name: "",
  brand: "",
  categoryId: 0,
  originalPrice: 0,
  price: 0,
  stock: 0,
  description: "",
  images: [""],
  colorVariants: [{ name: "Đen (Black)", stock: 0 }],
  specs: [],
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [search, setSearch] = useState("");
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [tempStock, setTempStock] = useState<string>("0");
  const [stockEditError, setStockEditError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete Confirm Modal State
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Danh sách gợi ý thương hiệu phong phú (Laptop, PC, Chuột, Bàn phím...)
  const suggestedBrands = useMemo(() => {
    const set = new Set<string>(DEFAULT_BRAND_SUGGESTIONS);
    products.forEach((p) => {
      if (p.brand && p.brand.trim()) {
        set.add(p.brand.trim());
      }
    });
    return Array.from(set);
  }, [products]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories", {
        headers: getAuthHeaders(),
        credentials: "include",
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
    setErrors({});
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    // Chuẩn bị danh sách ảnh
    const loadedImages =
      p.images && p.images.length > 0
        ? [...p.images]
        : ["/images/products/dell-15.svg"];

    // Chuẩn bị danh sách thông số kỹ thuật động (tự động chuẩn hóa và gộp từ đồng nghĩa)
    const loadedSpecs: ProductSpecItem[] = [];
    if (p.specs && typeof p.specs === "object") {
      Object.entries(p.specs).forEach(([k, v]) => {
        if (v && String(v).trim().length > 0) {
          let normalizedName = k.trim();
          const lk = normalizedName.toLowerCase();
          if (lk === "cpu") normalizedName = "CPU";
          else if (lk === "ram") normalizedName = "RAM";
          else if (lk === "storage" || lk === "ssd") normalizedName = "Ổ cứng";
          else if (lk === "gpu" || lk === "vga") normalizedName = "Card đồ họa";
          else if (lk === "screen") normalizedName = "Màn hình";
          else if (lk === "keyboard") normalizedName = "Bàn phím";
          else if (lk === "battery") normalizedName = "Pin";
          else if (lk === "weight") normalizedName = "Trọng lượng";

          const existing = loadedSpecs.find(
            (s) => s.name.toLowerCase() === normalizedName.toLowerCase()
          );
          if (existing) {
            if (!existing.value) existing.value = String(v);
          } else {
            loadedSpecs.push({ name: normalizedName, value: String(v) });
          }
        }
      });
    }

    if (loadedSpecs.length === 0) {
      loadedSpecs.push(
        { name: "CPU", value: "" },
        { name: "RAM", value: "" },
        { name: "Ổ cứng", value: "" },
        { name: "Card đồ họa", value: "" },
        { name: "Màn hình", value: "" }
      );
    }

    const loadedColorVariants: ProductColorVariantItem[] =
      p.colorVariants && p.colorVariants.length > 0
        ? p.colorVariants.map((c) => ({
            id: c.id,
            name: c.name,
            stock: typeof c.stock === "number" ? c.stock : 0,
          }))
        : [{ name: "Mặc định", stock: typeof p.stock === "number" ? p.stock : 0 }];

    setFormData({
      id: p.id,
      name: p.name,
      brand: p.brand || "",
      categoryId: p.categoryId || 0,
      originalPrice: p.originalPrice || p.price,
      price: p.price,
      stock: loadedColorVariants.reduce((sum, c) => sum + (c.stock || 0), 0),
      description: p.description || "",
      images: loadedImages,
      colorVariants: loadedColorVariants,
      specs: loadedSpecs,
    });
    setFormError("");
    setErrors({});
    setIsModalOpen(true);
  };

  // Quản lý ảnh
  const handleAddImage = () => {
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ""],
    }));
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => {
      const nextImages = prev.images.filter((_, i) => i !== index);
      return {
        ...prev,
        images: nextImages.length > 0 ? nextImages : [""],
      };
    });
  };

  const handleImageChange = (index: number, value: string) => {
    setFormData((prev) => {
      const nextImages = [...prev.images];
      nextImages[index] = value;
      return { ...prev, images: nextImages };
    });
  };

  const handleAddPresetImage = (url: string) => {
    setFormData((prev) => {
      // Nếu ô ảnh đầu tiên trống thì điền vào, ngược lại thêm mới
      if (prev.images.length === 1 && !prev.images[0].trim()) {
        return { ...prev, images: [url] };
      }
      return { ...prev, images: [...prev.images, url] };
    });
  };

  // Quản lý danh sách màu sắc & tồn kho theo từng màu (MauSac.soLuongTon)
  const handleAddColorVariant = () => {
    setFormData((prev) => ({
      ...prev,
      colorVariants: [...prev.colorVariants, { name: "", stock: 0 }],
    }));
    clearFieldError(setErrors, "colorVariants");
  };

  const handleRemoveColorVariant = (index: number) => {
    setFormData((prev) => {
      if (prev.colorVariants.length <= 1) return prev;
      const next = prev.colorVariants.filter((_, i) => i !== index);
      return {
        ...prev,
        colorVariants: next,
        stock: next.reduce((sum, c) => sum + (c.stock || 0), 0),
      };
    });
    clearFieldError(setErrors, "colorVariants");
  };

  const handleColorVariantChange = (
    index: number,
    field: "name" | "stock",
    val: string | number
  ) => {
    setFormData((prev) => {
      const next = [...prev.colorVariants];
      if (field === "name") {
        next[index] = { ...next[index], name: String(val) };
      } else {
        const parsed = Number(val);
        next[index] = {
          ...next[index],
          stock: Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0,
        };
      }
      return {
        ...prev,
        colorVariants: next,
        stock: next.reduce((sum, c) => sum + (c.stock || 0), 0),
      };
    });
    clearFieldError(setErrors, "colorVariants");
  };

  // Quản lý thông số kỹ thuật động
  const handleAddSpec = (name = "", value = "") => {
    setFormData((prev) => ({
      ...prev,
      specs: [...prev.specs, { name, value }],
    }));
  };

  const handleRemoveSpec = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== index),
    }));
  };

  const handleSpecChange = (index: number, field: "name" | "value", val: string) => {
    setFormData((prev) => {
      const nextSpecs = [...prev.specs];
      nextSpecs[index] = { ...nextSpecs[index], [field]: val };
      return { ...prev, specs: nextSpecs };
    });
  };

  const handleQuickAddSpec = (name: string) => {
    const lName = name.toLowerCase().trim();
    const isGpu = lName === "card đồ họa" || lName === "gpu" || lName === "vga";
    const isCpu = lName === "cpu" || lName === "vi xử lý";
    const isRam = lName === "ram" || lName === "bộ nhớ";
    const isStorage = lName === "ổ cứng" || lName === "storage" || lName === "ssd";
    const isScreen = lName === "màn hình" || lName === "screen";

    const exists = formData.specs.some((s) => {
      const sName = s.name.toLowerCase().trim();
      if (sName === lName) return true;
      if (isGpu && (sName === "card đồ họa" || sName === "gpu" || sName === "vga")) return true;
      if (isCpu && (sName === "cpu" || sName === "vi xử lý")) return true;
      if (isRam && (sName === "ram" || sName === "bộ nhớ")) return true;
      if (isStorage && (sName === "ổ cứng" || sName === "storage" || sName === "ssd")) return true;
      if (isScreen && (sName === "màn hình" || sName === "screen")) return true;
      return false;
    });

    if (!exists) {
      handleAddSpec(name, "");
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const validColorVariants = formData.colorVariants
      .map((c) => ({
        id: c.id,
        name: c.name.trim(),
        stock: Number.isFinite(c.stock) ? Math.floor(c.stock) : 0,
      }))
      .filter((c) => c.name.length > 0);

    let colorVariantsError = "";
    if (validColorVariants.length === 0) {
      colorVariantsError = "Vui lòng nhập ít nhất một màu sắc cho sản phẩm.";
    } else {
      const seen = new Set<string>();
      for (const cv of validColorVariants) {
        if (cv.name.length > 50) {
          colorVariantsError = `Tên màu "${cv.name}" không được vượt quá 50 ký tự.`;
          break;
        }
        if (cv.stock < 0) {
          colorVariantsError = `Tồn kho màu "${cv.name}" không thể âm.`;
          break;
        }
        const key = cv.name.toLowerCase();
        if (seen.has(key)) {
          colorVariantsError = `Tên màu "${cv.name}" bị trùng lặp.`;
          break;
        }
        seen.add(key);
      }
    }

    const totalVariantStock = validColorVariants.reduce((sum, c) => sum + c.stock, 0);

    const errs = compactErrors({
      name: validateRequiredText(formData.name, "Tên sản phẩm", 255),
      brand: validateRequiredText(formData.brand, "Thương hiệu", 100),
      categoryId: categories.some((c) => c.id === formData.categoryId)
        ? ""
        : "Vui lòng chọn danh mục sản phẩm.",
      originalPrice:
        !(formData.originalPrice > 0)
          ? "Giá niêm yết phải lớn hơn 0."
          : formData.price > 0 && formData.originalPrice < formData.price
          ? "Giá niêm yết phải lớn hơn hoặc bằng giá bán."
          : "",
      price: !(formData.price > 0) ? "Giá bán phải lớn hơn 0." : "",
      colorVariants: colorVariantsError,
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError("");
      focusFirstError(errs, ["name", "brand", "categoryId", "originalPrice", "price", "colorVariants"]);
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    // Lọc danh sách ảnh hợp lệ
    const validImages = formData.images
      .map((img) => img.trim())
      .filter((img) => img.length > 0);

    // Chuẩn bị danh sách specs đúng cấu trúc SpecItem của Spring Boot
    const validSpecs = formData.specs
      .filter((s) => s.name.trim().length > 0 && s.value.trim().length > 0)
      .map((s) => ({
        name: s.name.trim(),
        value: s.value.trim(),
        valueNumber: null,
      }));

    const payload = {
      name: formData.name.trim(),
      brand: formData.brand.trim(),
      categoryId: formData.categoryId,
      originalPrice: formData.originalPrice,
      price: formData.price,
      stock: totalVariantStock,
      description: formData.description.trim(),
      status: "ACTIVE",
      images: validImages.length > 0 ? validImages : ["/images/products/dell-15.svg"],
      colorVariants: validColorVariants,
      specs: validSpecs,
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
        setIsModalOpen(false);
        alert(
          isEdit
            ? "Cập nhật sản phẩm thành công vào hệ thống!"
            : "Thêm sản phẩm mới thành công vào hệ thống!"
        );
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
        await fetchProducts();
      } else {
        if (res.status === 401 || res.status === 403) {
          const err =
            "Lỗi 403: Phiên làm việc đã hết hạn hoặc bạn chưa đăng nhập tài khoản Quản trị viên (admin@laptop88.vn)!";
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
      const err =
        "Không thể kết nối đến máy chủ Backend Spring Boot (cổng 8080). Vui lòng kiểm tra dịch vụ backend đang chạy!";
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
        const data = await res.json().catch(() => null);
        setDeletingProduct(null);
        await fetchProducts();
        if (data?.data?.action === "SOFT_DELETED" && data?.message) {
          alert(data.message);
        }
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message || data?.error?.message || "Không thể xóa sản phẩm. Vui lòng kiểm tra quyền Admin.");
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
    if ((p.colorVariants?.length ?? 0) >= 2) {
      handleOpenEditModal(p);
      return;
    }
    setEditingStockId(p.id);
    setTempStock(String(p.stock));
    setStockEditError("");
  };

  const saveStock = async (id: number) => {
    const current = products.find((p) => p.id === id);
    const stockErr = validateInteger(tempStock, "Số lượng tồn kho", { min: 0 });
    if (stockErr) {
      setStockEditError(stockErr);
      return;
    }
    const newStock = Number(tempStock.trim());
    const singleColorId =
      current?.colorVariants?.length === 1 ? current.colorVariants[0]?.id : undefined;
    setStockEditError("");
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: newStock } : p))
    );
    setEditingStockId(null);

    try {
      const payload: Record<string, number> = { stock: newStock };
      if (singleColorId != null) {
        payload.colorId = singleColorId;
      }
      const res = await fetch(`/api/admin/products/${id}/stock`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const resData = await res.json().catch(() => null);
        if (resData?.success && resData?.data) {
          const updated: Product = resData.data;
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, ...updated } : p))
          );
        }
      } else if (current) {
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

  const kw = search.trim().toLowerCase();
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(kw) ||
      p.brand.toLowerCase().includes(kw)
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
            Thêm sản phẩm mới, cập nhật N ảnh gallery, cấu hình thông số kỹ thuật động và điều chỉnh tồn kho trong CSDL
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
            name="search"
            maxLength={100}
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

                  // Lấy nhanh thông số hiển thị ở bảng
                  const cpu =
                    product.specs?.cpu ||
                    product.specs?.["CPU"] ||
                    product.specs?.["Vi xử lý"] ||
                    "";
                  const ram =
                    product.specs?.ram ||
                    product.specs?.["RAM"] ||
                    product.specs?.["Bộ nhớ trong"] ||
                    "";
                  const gpu =
                    product.specs?.gpu ||
                    product.specs?.["Card đồ họa"] ||
                    product.specs?.["GPU"] ||
                    "";

                  return (
                    <tr
                      key={`admin-prod-${product.id}-${index}`}
                      className={`hover:bg-gray-50/70 transition-colors ${
                        isHidden ? "opacity-60 bg-gray-50/30" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="w-12 h-10 bg-gray-50 border border-gray-200 rounded flex items-center justify-center overflow-hidden p-0.5 shrink-0 relative group">
                          {product.images && product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Package className="w-4 h-4 text-gray-300" />
                          )}
                          {product.images && product.images.length > 1 && (
                            <span className="absolute bottom-0.5 right-0.5 bg-black/70 text-white text-[9px] px-1 rounded">
                              +{product.images.length - 1}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-semibold text-gray-900 truncate">
                          {product.name}
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5 truncate">
                          {[cpu, ram, gpu].filter(Boolean).join(" • ") || "Chưa thiết lập thông số"}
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
                          <div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              name={`stock-${product.id}`}
                              value={tempStock}
                              onKeyDown={blockNonDigitKeys}
                              onChange={(e) => {
                                setTempStock(e.target.value);
                                setStockEditError("");
                              }}
                              className={`w-16 h-7 px-2 border rounded text-xs font-semibold focus:outline-none ${borderClass(!!stockEditError, "border-red-500")}`}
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
                          {stockEditError && <p className={FIELD_ERROR_CLASS}>{stockEditError}</p>}
                          </div>
                        ) : (
                          <button
                            onClick={() => startEditStock(product)}
                            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-gray-100 font-medium text-gray-900 cursor-pointer"
                            title={
                              (product.colorVariants?.length ?? 0) >= 2
                                ? "Sản phẩm có nhiều màu — nhấn để mở bảng sửa tồn kho từng màu"
                                : "Nhấn để sửa nhanh tồn kho"
                            }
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-3xl w-full border border-gray-200 shadow-2xl overflow-hidden my-6">
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-red-600" />
                <span>{formData.id ? "Chỉnh sửa sản phẩm & thông số CSDL" : "Thêm laptop mới vào CSDL"}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmitForm} className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2.5 rounded-md flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* 1. Basic Info */}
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
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      clearFieldError(setErrors, "name");
                    }}
                    placeholder="Ví dụ: Acer Nitro ProPanel ANV15-52-50RB hoặc Lenovo LOQ 15"
                    className={`w-full h-8 px-3 text-xs border rounded focus:outline-none focus:border-red-600 ${borderClass(!!errors.name, "border-gray-300")}`}
                  />
                  {errors.name && <p className={FIELD_ERROR_CLASS}>{errors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Thương hiệu <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        list="admin-brand-suggestions"
                        name="brand"
                        id="brand"
                        value={formData.brand}
                        onChange={(e) => {
                          setFormData({ ...formData, brand: e.target.value });
                          clearFieldError(setErrors, "brand");
                        }}
                        placeholder="Chọn hoặc gõ (VD: Dell, Logitech...)"
                        className={`w-full h-8 px-2.5 text-xs border rounded focus:outline-none focus:border-red-600 bg-white ${borderClass(!!errors.brand, "border-gray-300")}`}
                      />
                      {errors.brand && <p className={FIELD_ERROR_CLASS}>{errors.brand}</p>}
                      <datalist id="admin-brand-suggestions">
                        {suggestedBrands.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Phân khúc danh mục <span className="text-red-600">*</span>
                    </label>
                    <select
                      name="categoryId"
                      id="categoryId"
                      value={formData.categoryId || ""}
                      onChange={(e) => {
                        setFormData({ ...formData, categoryId: Number(e.target.value) });
                        clearFieldError(setErrors, "categoryId");
                      }}
                      className={`w-full h-8 px-2 text-xs border rounded focus:outline-none focus:border-red-600 bg-white ${borderClass(!!errors.categoryId, "border-gray-300")}`}
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && <p className={FIELD_ERROR_CLASS}>{errors.categoryId}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Giá niêm yết (VNĐ) <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      name="originalPrice"
                      id="originalPrice"
                      min="0"
                      step="any"
                      placeholder="VD: 18000000"
                      value={formData.originalPrice === 0 ? "" : formData.originalPrice}
                      onKeyDown={blockNonDigitKeys}
                      onChange={(e) => {
                        setFormData({ ...formData, originalPrice: e.target.value === "" ? 0 : Number(e.target.value) });
                        clearFieldError(setErrors, "originalPrice");
                      }}
                      className={`w-full h-8 px-3 text-xs border rounded focus:outline-none focus:border-red-600 ${borderClass(!!errors.originalPrice, "border-gray-300")}`}
                    />
                    {errors.originalPrice && <p className={FIELD_ERROR_CLASS}>{errors.originalPrice}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Giá bán khuyến mãi (VNĐ) <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      name="price"
                      id="price"
                      min="0"
                      step="any"
                      placeholder="VD: 16500000"
                      value={formData.price === 0 ? "" : formData.price}
                      onKeyDown={blockNonDigitKeys}
                      onChange={(e) => {
                        setFormData({ ...formData, price: e.target.value === "" ? 0 : Number(e.target.value) });
                        clearFieldError(setErrors, "price");
                        clearFieldError(setErrors, "originalPrice");
                      }}
                      className={`w-full h-8 px-3 text-xs border rounded focus:outline-none focus:border-red-600 font-bold text-red-600 ${borderClass(!!errors.price, "border-gray-300")}`}
                    />
                    {errors.price && <p className={FIELD_ERROR_CLASS}>{errors.price}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Tổng tồn kho (tự tính theo màu)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`${formData.colorVariants.reduce((sum, c) => sum + (c.stock || 0), 0)} máy`}
                      className="w-full h-8 px-3 text-xs border border-gray-200 rounded bg-gray-100 text-gray-700 font-semibold cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Quản lý màu sắc & tồn kho từng màu (MauSac.soLuongTon) */}
                <div className="pt-2 space-y-2" id="colorVariants">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-gray-800">
                      Màu sắc & tồn kho từng màu <span className="text-red-600">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAddColorVariant}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm màu</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.colorVariants.map((cv, idx) => (
                      <div key={cv.id ?? `new-${idx}`} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="VD: Đen (Black), Bạc (Silver), Xám..."
                          value={cv.name}
                          maxLength={50}
                          onChange={(e) => handleColorVariantChange(idx, "name", e.target.value)}
                          className="flex-1 h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600"
                        />
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Tồn kho"
                          value={cv.stock}
                          onKeyDown={blockNonDigitKeys}
                          onChange={(e) =>
                            handleColorVariantChange(
                              idx,
                              "stock",
                              e.target.value === "" ? 0 : Number(e.target.value)
                            )
                          }
                          className="w-28 h-8 px-3 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600 text-right font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveColorVariant(idx)}
                          disabled={formData.colorVariants.length <= 1}
                          className="p-1.5 text-gray-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                          title="Xóa màu này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {errors.colorVariants && <p className={FIELD_ERROR_CLASS}>{errors.colorVariants}</p>}
                </div>
              </div>

              {/* 2. Multiple Images Management */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-1 border-b border-gray-100 flex items-center justify-between">
                  <span>2. Quản lý hình ảnh (Hỗ trợ nhiều ảnh cho Slider & Gallery)</span>
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm ảnh mới</span>
                  </button>
                </div>

                {/* Gợi ý chọn ảnh mẫu nhanh */}
                <div>
                  <span className="text-[11px] text-gray-500 mb-1.5 block">
                    Bấm để thêm nhanh mẫu ảnh có sẵn:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        type="button"
                        key={img.url}
                        onClick={() => handleAddPresetImage(img.url)}
                        className="px-2 py-1 text-[11px] border border-gray-200 hover:border-red-500 hover:text-red-600 rounded bg-gray-50 hover:bg-red-50/20 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-2.5 h-2.5 text-gray-400" />
                        <span>{img.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Danh sách từng ảnh với preview */}
                <div className="space-y-2">
                  {formData.images.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 p-2 bg-gray-50 border border-gray-200 rounded-md"
                    >
                      {/* Thumbnail Preview */}
                      <div className="w-12 h-10 bg-white border border-gray-200 rounded flex items-center justify-center overflow-hidden shrink-0">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-gray-300" />
                        )}
                      </div>

                      {/* Input URL */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[11px] font-semibold text-gray-700">
                            Ảnh {idx + 1}:
                          </span>
                          {idx === 0 && (
                            <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded">
                              Ảnh đại diện (Cover)
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={imgUrl}
                          onChange={(e) => handleImageChange(idx, e.target.value)}
                          placeholder="Nhập link ảnh (VD: /images/products/acer-nitro-v.jpg hoặc link https://...)"
                          className="w-full h-7 px-2 text-xs bg-white border border-gray-300 rounded focus:outline-none focus:border-red-600 font-mono text-gray-700"
                        />
                      </div>

                      {/* Nút xóa ảnh */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        disabled={formData.images.length <= 1}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer shrink-0"
                        title="Xóa ảnh này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Dynamic Specifications (EAV Pattern) */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-1 border-b border-gray-100 flex items-center justify-between">
                  <span>3. Thông số kỹ thuật chi tiết (Động theo CSDL)</span>
                  <button
                    type="button"
                    onClick={() => handleAddSpec("", "")}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm thông số</span>
                  </button>
                </div>

                {/* Quick Add Suggestion Chips */}
                <div>
                  <span className="text-[11px] text-gray-500 mb-1.5 block">
                    Bấm để thêm nhanh các loại thông số phổ biến:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_SPEC_SUGGESTIONS.map((sug) => {
                      const alreadyAdded = formData.specs.some(
                        (s) => s.name.toLowerCase().trim() === sug.toLowerCase().trim()
                      );
                      return (
                        <button
                          type="button"
                          key={sug}
                          onClick={() => handleQuickAddSpec(sug)}
                          disabled={alreadyAdded}
                          className={`px-2 py-0.5 text-[11px] rounded transition-all cursor-pointer flex items-center gap-1 ${
                            alreadyAdded
                              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                              : "bg-amber-50/60 border border-amber-300 text-amber-800 hover:bg-amber-100"
                          }`}
                        >
                          <Tag className="w-2.5 h-2.5" />
                          <span>+ {sug}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Spec Key-Value Rows */}
                <div className="space-y-2 border border-gray-200 rounded-md p-2.5 bg-gray-50/50 max-h-72 overflow-y-auto">
                  {formData.specs.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleSpecChange(idx, "name", e.target.value)}
                        placeholder="Tên thông số (VD: CPU, Cổng giao tiếp...)"
                        className="w-1/3 min-w-[120px] h-7.5 px-2.5 text-xs bg-white border border-gray-300 rounded font-semibold text-gray-700 focus:outline-none focus:border-red-600"
                      />
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
                        placeholder="Giá trị (VD: Intel Core i5, 16GB, 2x USB Type-A...)"
                        className="flex-1 h-7.5 px-2.5 text-xs bg-white border border-gray-300 rounded text-gray-800 focus:outline-none focus:border-red-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSpec(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                        title="Xóa thông số này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {formData.specs.length === 0 && (
                    <div className="py-4 text-center text-xs text-gray-400">
                      Chưa có thông số nào. Nhấn "+ Thêm thông số" hoặc bấm các thẻ gợi ý bên trên.
                    </div>
                  )}
                </div>
              </div>

              {/* 4. Description */}
              <div className="space-y-1 pt-2">
                <label className="block text-xs font-semibold text-gray-700">
                  4. Mô tả sản phẩm & Đặc điểm nổi bật
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Nhập thông tin giới thiệu, các ưu điểm của sản phẩm..."
                  className="w-full p-2.5 text-xs border border-gray-300 rounded focus:outline-none focus:border-red-600 leading-relaxed"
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
                  Nếu sản phẩm chưa phát sinh trong đơn hàng hay giỏ hàng, sản phẩm sẽ bị xóa vĩnh viễn khỏi CSDL; ngược lại sẽ được chuyển sang trạng thái Ẩn.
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
