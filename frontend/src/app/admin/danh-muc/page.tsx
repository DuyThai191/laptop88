"use client";

import { useState, useEffect } from "react";
import {
  FolderTree,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle2,
  FolderPlus,
  Layers,
  Package,
  X,
  ChevronRight,
  Folder,
} from "lucide-react";
import {
  FieldErrors,
  FIELD_ERROR_CLASS,
  borderClass,
  clearFieldError,
  focusFirstError,
  validateRequiredText,
} from "@/lib/validation";

interface SubCategory {
  id: number;
  name: string;
  parentCategoryId: number;
  parentCategoryName: string;
  productCount: number;
}

interface ParentCategory {
  id: number;
  name: string;
  subcategoryCount: number;
  productCount: number;
  categories: SubCategory[];
}

export default function AdminCategoriesPage() {
  const [data, setData] = useState<ParentCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"tree" | "parent" | "sub">("tree");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modals
  const [parentModalOpen, setParentModalOpen] = useState(false);
  const [parentForm, setParentForm] = useState<{ id?: number; name: string }>({ name: "" });

  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subForm, setSubForm] = useState<{ id?: number; name: string; parentCategoryId: number }>({
    name: "",
    parentCategoryId: 1,
  });

  const [deletingItem, setDeletingItem] = useState<{
    type: "parent" | "sub";
    id: number;
    name: string;
    productCount: number;
    subCount?: number;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories", {
        headers: getAuthHeaders(),
        credentials: "include",
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          setData(json.data);
        }
      } else {
        // Fallback: Nếu backend chưa có hoặc lỗi, gọi api công khai
        const fallbackRes = await fetch("/api/categories");
        if (fallbackRes.ok) {
          const fbJson = await fallbackRes.json();
          if (fbJson?.data) {
            const mapped: ParentCategory[] = fbJson.data.map((p: any) => ({
              id: p.id,
              name: p.name,
              subcategoryCount: p.categories?.length || 0,
              productCount: 0,
              categories: (p.categories || []).map((c: any) => ({
                id: c.id,
                name: c.name,
                parentCategoryId: p.id,
                parentCategoryName: p.name,
                productCount: 0,
              })),
            }));
            setData(mapped);
          }
        }
      }
    } catch {
      setMessage({ type: "error", text: "Không thể kết nối đến máy chủ quản lý danh mục." });
    } finally {
      setLoading(false);
    }
  };

  // Submit Parent Category
  const handleSaveParent = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};
    const nameErr = validateRequiredText(parentForm.name, "Tên danh mục cha", 100);
    if (nameErr) errs.name = nameErr;
    setErrors(errs);
    if (errs.name) {
      focusFirstError(errs, ["name"]);
      return;
    }

    setIsSubmitting(true);
    try {
      const isEdit = Boolean(parentForm.id);
      const url = isEdit
        ? `/api/admin/categories/parent/${parentForm.id}`
        : "/api/admin/categories/parent";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ name: parentForm.name.trim() }),
      });

      const resData = await res.json();
      if (res.ok && resData?.success) {
        setMessage({
          type: "success",
          text: isEdit ? "Cập nhật danh mục cha thành công!" : "Thêm mới danh mục cha thành công!",
        });
        setParentModalOpen(false);
        setParentForm({ name: "" });
        await fetchCategories();
      } else {
        setMessage({
          type: "error",
          text: resData?.message || "Không thể lưu danh mục cha. Vui lòng thử lại.",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối khi lưu danh mục cha." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Sub Category
  const handleSaveSub = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};
    const nameErr = validateRequiredText(subForm.name, "Tên danh mục con", 100);
    if (nameErr) errs.name = nameErr;
    if (!subForm.parentCategoryId) errs.parentCategoryId = "Vui lòng chọn danh mục cha trực thuộc.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstError(errs, ["parentCategoryId", "name"]);
      return;
    }

    setIsSubmitting(true);
    try {
      const isEdit = Boolean(subForm.id);
      const url = isEdit
        ? `/api/admin/categories/${subForm.id}`
        : "/api/admin/categories";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          name: subForm.name.trim(),
          parentCategoryId: Number(subForm.parentCategoryId),
        }),
      });

      const resData = await res.json();
      if (res.ok && resData?.success) {
        setMessage({
          type: "success",
          text: isEdit ? "Cập nhật danh mục con thành công!" : "Thêm mới danh mục con thành công!",
        });
        setSubModalOpen(false);
        setSubForm({ name: "", parentCategoryId: data[0]?.id || 0 });
        await fetchCategories();
      } else {
        setMessage({
          type: "error",
          text: resData?.message || "Không thể lưu danh mục con. Vui lòng kiểm tra lại.",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối khi lưu danh mục con." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    setIsSubmitting(true);

    try {
      const url =
        deletingItem.type === "parent"
          ? `/api/admin/categories/parent/${deletingItem.id}`
          : `/api/admin/categories/${deletingItem.id}`;

      const res = await fetch(url, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      const resData = await res.json().catch(() => null);
      if (res.ok) {
        setMessage({
          type: "success",
          text: `Đã xóa ${deletingItem.type === "parent" ? "danh mục cha" : "danh mục con"} "${deletingItem.name}" thành công!`,
        });
        setDeletingItem(null);
        await fetchCategories();
      } else {
        setMessage({
          type: "error",
          text: resData?.message || "Không thể xóa danh mục. Có thể còn sản phẩm hoặc danh mục con đang phụ thuộc.",
        });
        setDeletingItem(null);
      }
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối khi gửi yêu cầu xóa danh mục." });
      setDeletingItem(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Stats calculation
  const totalParents = data.length;
  const allSubCategories = data.flatMap((p) => p.categories || []);
  const totalSubs = allSubCategories.length;
  const totalProducts = data.reduce((acc, curr) => acc + (curr.productCount || 0), 0);

  // Filtered lists
  const kw = search.trim().toLowerCase();
  const filteredParents = data.filter((p) =>
    p.name.toLowerCase().includes(kw)
  );

  const filteredSubs = allSubCategories.filter(
    (s) =>
      s.name.toLowerCase().includes(kw) ||
      s.parentCategoryName.toLowerCase().includes(kw)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-red-600" />
            Quản lý danh mục (DanhMucCha & DanhMucCon)
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Phân cấp 2 cấp độ chuẩn theo sơ đồ CSDL: Danh mục cha (maDMCha) và Danh mục con (maDMCon)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchCategories}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors"
            title="Đồng bộ danh mục từ CSDL"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
            <span>Tải lại</span>
          </button>

          <button
            onClick={() => {
              setParentForm({ name: "" });
              setErrors({});
              setParentModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-md text-xs font-semibold cursor-pointer transition-colors shadow-xs"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>+ Thêm Danh mục cha</span>
          </button>

          <button
            onClick={() => {
              setSubForm({ name: "", parentCategoryId: data[0]?.id || 0 });
              setErrors({});
              setSubModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold cursor-pointer transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Danh mục con</span>
          </button>
        </div>
      </div>

      {/* Alert Notification */}
      {message && (
        <div
          className={`p-3.5 rounded-md flex items-start gap-2.5 text-xs border ${
            message.type === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 font-medium">{message.text}</div>
          <button
            onClick={() => setMessage(null)}
            className="text-gray-400 hover:text-gray-600 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-md p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Danh mục cha (DanhMucCha)</span>
            <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center">
              <Folder className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">{totalParents}</div>
          <p className="text-[11px] text-gray-400 mt-1">Cấp cao nhất của hệ thống cây danh mục</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-md p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Danh mục con (DanhMucCon)</span>
            <div className="w-8 h-8 rounded-md bg-red-50 text-red-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">{totalSubs}</div>
          <p className="text-[11px] text-gray-400 mt-1">Gắn trực tiếp với bảng SanPham qua maDMCon</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-md p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Sản phẩm phân loại</span>
            <div className="w-8 h-8 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">{totalProducts}</div>
          <p className="text-[11px] text-gray-400 mt-1">Tổng sản phẩm đã được gắn danh mục</p>
        </div>
      </div>

      {/* View Filter Tabs & Search */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        {/* Tabs */}
        <div className="flex items-center gap-1 border-b sm:border-b-0 border-gray-200 pb-2 sm:pb-0">
          <button
            onClick={() => setActiveTab("tree")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === "tree"
                ? "bg-red-50 text-red-600 font-bold"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Dạng cây phân cấp (Tree View)
          </button>
          <button
            onClick={() => setActiveTab("parent")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === "parent"
                ? "bg-red-50 text-red-600 font-bold"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Bảng Danh mục cha ({totalParents})
          </button>
          <button
            onClick={() => setActiveTab("sub")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === "sub"
                ? "bg-red-50 text-red-600 font-bold"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Bảng Danh mục con ({totalSubs})
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên danh mục..."
            className="w-full h-8 pl-8 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Main Content Render */}
      {loading ? (
        <div className="bg-white border border-gray-200 rounded-md p-12 text-center text-xs text-gray-500">
          <RefreshCw className="w-6 h-6 animate-spin text-red-600 mx-auto mb-2" />
          Đang tải dữ liệu danh mục từ MySQL...
        </div>
      ) : activeTab === "tree" ? (
        /* ================= TREE VIEW ================= */
        <div className="space-y-3">
          {filteredParents.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-md p-8 text-center text-xs text-gray-500">
              Không tìm thấy danh mục nào phù hợp với từ khóa tìm kiếm.
            </div>
          ) : (
            filteredParents.map((parent) => (
              <div
                key={parent.id}
                className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-xs"
              >
                {/* Parent Row */}
                <div className="bg-gray-50/80 px-4 py-3 flex items-center justify-between border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                      #{parent.id}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-sm flex items-center gap-2">
                        {parent.name}
                        <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-full font-medium">
                          DanhMucCha
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        {parent.categories?.length || 0} danh mục con • {parent.productCount || 0} sản phẩm
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSubForm({ name: "", parentCategoryId: parent.id });
                        setSubModalOpen(true);
                      }}
                      className="px-2.5 py-1 text-xs text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md font-medium cursor-pointer"
                      title="Thêm danh mục con vào đây"
                    >
                      + Thêm con
                    </button>
                    <button
                      onClick={() => {
                        setParentForm({ id: parent.id, name: parent.name });
                        setParentModalOpen(true);
                      }}
                      className="p-1.5 text-gray-500 hover:text-blue-600 rounded hover:bg-gray-100 cursor-pointer"
                      title="Sửa danh mục cha"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setDeletingItem({
                          type: "parent",
                          id: parent.id,
                          name: parent.name,
                          productCount: parent.productCount || 0,
                          subCount: parent.categories?.length || 0,
                        })
                      }
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded hover:bg-gray-100 cursor-pointer"
                      title="Xóa danh mục cha"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subcategories List */}
                {parent.categories && parent.categories.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {parent.categories.map((sub) => (
                      <div
                        key={sub.id}
                        className="px-4 py-2.5 pl-10 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-xs font-mono text-gray-400">#{sub.id}</span>
                          <span className="text-xs font-semibold text-gray-800">{sub.name}</span>
                          <span className="text-[10px] px-1.5 py-0.2 bg-gray-100 text-gray-500 rounded">
                            {sub.productCount || 0} sản phẩm
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setSubForm({
                                id: sub.id,
                                name: sub.name,
                                parentCategoryId: sub.parentCategoryId,
                              });
                              setSubModalOpen(true);
                            }}
                            className="p-1 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100 cursor-pointer"
                            title="Sửa danh mục con"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingItem({
                                type: "sub",
                                id: sub.id,
                                name: sub.name,
                                productCount: sub.productCount || 0,
                              })
                            }
                            className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100 cursor-pointer"
                            title="Xóa danh mục con"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-3 text-xs text-gray-400 italic pl-10">
                    Chưa có danh mục con trực thuộc. Bấm &quot;+ Thêm con&quot; để tạo.
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : activeTab === "parent" ? (
        /* ================= PARENT CATEGORIES TABLE ================= */
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Mã DM Cha (maDMCha)</th>
                <th className="py-3 px-4">Tên danh mục cha (tenDMCha)</th>
                <th className="py-3 px-4">Số DM con trực thuộc</th>
                <th className="py-3 px-4">Số sản phẩm liên kết</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredParents.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-gray-700">#{p.id}</td>
                  <td className="py-3 px-4 font-semibold text-gray-900">{p.name}</td>
                  <td className="py-3 px-4 text-gray-600">{p.categories?.length || 0} danh mục con</td>
                  <td className="py-3 px-4 text-gray-600">{p.productCount || 0} sản phẩm</td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <button
                      onClick={() => {
                        setParentForm({ id: p.id, name: p.name });
                        setParentModalOpen(true);
                      }}
                      className="p-1.5 text-gray-500 hover:text-blue-600 rounded hover:bg-gray-100 cursor-pointer"
                      title="Sửa"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setDeletingItem({
                          type: "parent",
                          id: p.id,
                          name: p.name,
                          productCount: p.productCount || 0,
                          subCount: p.categories?.length || 0,
                        })
                      }
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded hover:bg-gray-100 cursor-pointer"
                      title="Xóa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* ================= SUB CATEGORIES TABLE ================= */
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Mã DM Con (maDMCon)</th>
                <th className="py-3 px-4">Tên danh mục con (tenDMCon)</th>
                <th className="py-3 px-4">Thuộc Danh mục cha</th>
                <th className="py-3 px-4">Số sản phẩm (FK SanPham)</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSubs.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-gray-700">#{s.id}</td>
                  <td className="py-3 px-4 font-semibold text-gray-900">{s.name}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[11px] font-medium">
                      {s.parentCategoryName} (#{s.parentCategoryId})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{s.productCount || 0} sản phẩm</td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <button
                      onClick={() => {
                        setSubForm({
                          id: s.id,
                          name: s.name,
                          parentCategoryId: s.parentCategoryId,
                        });
                        setSubModalOpen(true);
                      }}
                      className="p-1.5 text-gray-500 hover:text-blue-600 rounded hover:bg-gray-100 cursor-pointer"
                      title="Sửa"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setDeletingItem({
                          type: "sub",
                          id: s.id,
                          name: s.name,
                          productCount: s.productCount || 0,
                        })
                      }
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded hover:bg-gray-100 cursor-pointer"
                      title="Xóa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= MODAL THÊM / SỬA DANH MỤC CHA ================= */}
      {parentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md w-full max-w-md shadow-lg overflow-hidden border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h3 className="text-xs font-bold text-gray-900">
                {parentForm.id ? "Chỉnh sửa Danh mục cha" : "Thêm Danh mục cha mới"}
              </h3>
              <button
                onClick={() => setParentModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSaveParent} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tên danh mục cha (tenDMCha) <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={parentForm.name}
                  onChange={(e) => {
                    setParentForm({ ...parentForm, name: e.target.value });
                    clearFieldError(setErrors, "name");
                  }}
                  placeholder="Ví dụ: Máy tính xách tay, Linh kiện PC..."
                  className={`w-full h-9 px-3 text-xs bg-gray-50 border rounded-md focus:bg-white focus:outline-none focus:border-red-600 ${borderClass(!!errors.name, "border-gray-300")}`}
                />
                {errors.name && <p className={FIELD_ERROR_CLASS}>{errors.name}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setParentModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-md font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 text-xs bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? "Đang lưu..." : parentForm.id ? "Cập nhật" : "Tạo mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL THÊM / SỬA DANH MỤC CON ================= */}
      {subModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md w-full max-w-md shadow-lg overflow-hidden border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h3 className="text-xs font-bold text-gray-900">
                {subForm.id ? "Chỉnh sửa Danh mục con" : "Thêm Danh mục con mới"}
              </h3>
              <button
                onClick={() => setSubModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSaveSub} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Thuộc Danh mục cha (maDMCha) <span className="text-red-600">*</span>
                </label>
                <select
                  name="parentCategoryId"
                  id="parentCategoryId"
                  value={subForm.parentCategoryId || ""}
                  onChange={(e) => {
                    setSubForm({ ...subForm, parentCategoryId: Number(e.target.value) });
                    clearFieldError(setErrors, "parentCategoryId");
                  }}
                  className={`w-full h-9 px-3 text-xs bg-gray-50 border rounded-md focus:bg-white focus:outline-none focus:border-red-600 ${borderClass(!!errors.parentCategoryId, "border-gray-300")}`}
                >
                  <option value="">-- Chọn danh mục cha --</option>
                  {data.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.id} - {p.name}
                    </option>
                  ))}
                </select>
                {errors.parentCategoryId && <p className={FIELD_ERROR_CLASS}>{errors.parentCategoryId}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tên danh mục con (tenDMCon) <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={subForm.name}
                  onChange={(e) => {
                    setSubForm({ ...subForm, name: e.target.value });
                    clearFieldError(setErrors, "name");
                  }}
                  placeholder="Ví dụ: Laptop Gaming, Laptop Văn phòng..."
                  className={`w-full h-9 px-3 text-xs bg-gray-50 border rounded-md focus:bg-white focus:outline-none focus:border-red-600 ${borderClass(!!errors.name, "border-gray-300")}`}
                />
                {errors.name && <p className={FIELD_ERROR_CLASS}>{errors.name}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSubModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-md font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 text-xs bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? "Đang lưu..." : subForm.id ? "Cập nhật" : "Tạo mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL XÁC NHẬN XÓA DANH MỤC ================= */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md w-full max-w-sm shadow-lg overflow-hidden border border-gray-200">
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Xác nhận xóa {deletingItem.type === "parent" ? "Danh mục cha" : "Danh mục con"}?
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Thao tác này sẽ xóa vĩnh viễn danh mục <strong>&quot;{deletingItem.name}&quot;</strong> khỏi CSDL MySQL.
                  </p>
                </div>
              </div>

              {deletingItem.productCount > 0 && (
                <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <strong>Cảnh báo:</strong> Đang có <strong>{deletingItem.productCount}</strong> sản phẩm liên kết với danh mục này. Vui lòng chuyển hoặc xóa sản phẩm trước khi xóa danh mục!
                </div>
              )}

              {deletingItem.type === "parent" && (deletingItem.subCount || 0) > 0 && (
                <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <strong>Chú ý:</strong> Danh mục cha này đang có <strong>{deletingItem.subCount}</strong> danh mục con trực thuộc!
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-md font-medium"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  disabled={isSubmitting || deletingItem.productCount > 0}
                  className="px-4 py-1.5 text-xs bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-xs disabled:opacity-40"
                >
                  {isSubmitting ? "Đang xóa..." : "Xác nhận xóa"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
