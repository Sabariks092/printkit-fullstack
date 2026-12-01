"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Save,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Tag,
} from "lucide-react";
import { CloudinaryUploader } from "./CloudinaryUploader";
import { getProductImage } from "@/utils/productImages";
import type {
  CategoryItem,
  ProductAttribute,
  ProductItem,
  ProductPrice,
} from "@/types/cms";

const CARD_TYPE_OPTIONS: { value: 1 | 2 | 3 | 4 | 5 | 6; label: string }[] = [
  { value: 1, label: "Type 1 — Multi-Option Matrix (e.g. Business Cards, Bill Books)" },
  { value: 2, label: "Type 2 — Size & Quantity Options (e.g. Flyers, Brochures, Stickers)" },
  { value: 3, label: "Type 3 — Size + Custom Quantity Stepper (e.g. Photo Frames, LED Signage)" },
  { value: 4, label: "Type 4 — Custom Width × Height sq.ft Calculator (e.g. Flex Banners)" },
  { value: 5, label: "Type 5 — Simple Options / Plans (e.g. Standees, Logo Design)" },
  { value: 6, label: "Type 6 — Contact / Custom Quote Only (No fixed price)" },
];

function emptyProduct(categories: CategoryItem[]): ProductItem {
  return {
    id: "",
    name: "",
    category: categories[0]?.name || "Brand Identity",
    type: "configurable",
    cardType: 2,
    description: "",
    imageUrl: "",
    imagePublicId: "",
    attributes: [
      { name: "Size", key: "size", type: "select", options: ["A4", "A5"], required: true },
      { name: "Quantity", key: "quantity", type: "select", options: ["100", "500", "1000"], required: true },
    ],
    pricing: [],
    contactMessage: "For complete details & quotation, chat with us directly.",
    pricingNote: "",
    sortOrder: 0,
    isActive: true,
  };
}

export function ProductsManager() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [dataSource, setDataSource] = useState<"database" | "defaults">("defaults");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Category quick-add
  const [newCategoryName, setNewCategoryName] = useState("");

  // Modal state
  const [isEditing, setIsEditing] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState<ProductItem>(emptyProduct([]));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products?includeInactive=true", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);
      if (prodRes.ok) {
        const d = (await prodRes.json()) as {
          products: ProductItem[];
          source: "database" | "defaults";
        };
        setProducts(d.products || []);
        setDataSource(d.source || "defaults");
      }
      if (catRes.ok) {
        const c = (await catRes.json()) as { categories: CategoryItem[] };
        setCategories(c.categories || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/products?includeInactive=true", { cache: "no-store" }).then((r) =>
        r.ok
          ? (r.json() as Promise<{
              products: ProductItem[];
              source: "database" | "defaults";
            }>)
          : null
      ),
      fetch("/api/categories", { cache: "no-store" }).then((r) =>
        r.ok ? (r.json() as Promise<{ categories: CategoryItem[] }>) : null
      ),
    ])
      .then(([prodData, catData]) => {
        if (!active) return;
        if (prodData) {
          setProducts(prodData.products || []);
          setDataSource(prodData.source || "defaults");
        }
        if (catData) {
          setCategories(catData.categories || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openNewModal = () => {
    setForm(emptyProduct(categories));
    setIsNew(true);
    setIsEditing(true);
    setFeedback(null);
  };

  const openEditModal = (prod: ProductItem) => {
    setForm(JSON.parse(JSON.stringify(prod)) as ProductItem);
    setIsNew(false);
    setIsEditing(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const url = isNew ? "/api/products" : `/api/products/${encodeURIComponent(form.id)}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save product");
      }

      setFeedback({ type: "success", text: isNew ? "Product created!" : "Product updated!" });
      await loadData();
      setIsEditing(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save product",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prod: ProductItem) => {
    if (!window.confirm(`Delete product "${prod.name}"? This cannot be undone.`)) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(prod.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to delete product");
      setFeedback({ type: "success", text: `Deleted "${prod.name}".` });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setFeedback(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          sortOrder: categories.length + 1,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not add category");
      setNewCategoryName("");
      setFeedback({ type: "success", text: "Category saved!" });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not add category",
      });
    }
  };

  // Attribute helpers
  const addAttribute = () => {
    setForm((prev) => ({
      ...prev,
      attributes: [
        ...(prev.attributes || []),
        { name: "Option", key: `option${(prev.attributes?.length || 0) + 1}`, type: "select", options: ["Standard", "Premium"], required: true },
      ],
    }));
  };

  const updateAttribute = (index: number, patch: Partial<ProductAttribute>) => {
    setForm((prev) => {
      const next = [...(prev.attributes || [])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, attributes: next };
    });
  };

  const removeAttribute = (index: number) => {
    setForm((prev) => ({
      ...prev,
      attributes: (prev.attributes || []).filter((_, i) => i !== index),
    }));
  };

  // Pricing helpers
  const generatePricingMatrix = () => {
    const selectAttrs = (form.attributes || []).filter(
      (a) => a.type === "select" && a.options && a.options.length > 0
    );
    if (selectAttrs.length === 0) return;

    const existingMap = new Map<string, ProductPrice>();
    for (const row of form.pricing || []) {
      const k = selectAttrs.map((a) => `${a.key}=${row.selections[a.key] ?? ""}`).join("|");
      existingMap.set(k, row);
    }

    const combinations: Record<string, string>[] = [{}];
    for (const attr of selectAttrs) {
      const nextCombos: Record<string, string>[] = [];
      for (const combo of combinations) {
        for (const opt of attr.options || []) {
          nextCombos.push({ ...combo, [attr.key]: opt });
        }
      }
      combinations.length = 0;
      combinations.push(...nextCombos);
      if (combinations.length > 250) break; // safety cap
    }

    const generated: ProductPrice[] = combinations.map((sel) => {
      const k = selectAttrs.map((a) => `${a.key}=${sel[a.key] ?? ""}`).join("|");
      const existing = existingMap.get(k);
      return existing ?? { selections: sel, price: 0, priceType: "fixed" };
    });

    setForm((prev) => ({ ...prev, pricing: generated }));
  };

  const addPricingRow = () => {
    const selections: Record<string, string> = {};
    for (const attr of form.attributes || []) {
      if (attr.type === "select" && attr.options?.[0]) {
        selections[attr.key] = attr.options[0];
      }
    }
    setForm((prev) => ({
      ...prev,
      pricing: [...(prev.pricing || []), { selections, price: 0, priceType: "fixed" }],
    }));
  };

  const updatePricingRow = (index: number, patch: Partial<ProductPrice>) => {
    setForm((prev) => {
      const next = [...(prev.pricing || [])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, pricing: next };
    });
  };

  const removePricingRow = (index: number) => {
    setForm((prev) => ({
      ...prev,
      pricing: (prev.pricing || []).filter((_, i) => i !== index),
    }));
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = categoryFilter === "all" || p.category === categoryFilter;
    const matchSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1E293B]">
            Products &amp; Pricing Catalogue
          </h2>
          <p className="text-xs text-[#475569]">
            Add, edit, or reorder products, Cloudinary thumbnails, selectable options, and dynamic pricing tables.
            {dataSource === "defaults" && (
              <span className="ml-2 text-[#B77900] font-semibold">
                (Viewing defaults — add Neon DATABASE_URL to persist edits)
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="px-4 py-2.5 rounded-xl bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-[#247A45]"
              : "bg-[#FFF2F2] border-[#FCD6D8] text-[#ED1B23]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Categories Strip */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#1E293B] flex items-center gap-1 mr-1">
            <Tag className="w-3.5 h-3.5 text-[#ED1B23]" /> Categories:
          </span>
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
              categoryFilter === "all"
                ? "bg-[#ED1B23] text-white shadow-2xs"
                : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.name)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                categoryFilter === cat.name
                  ? "bg-[#ED1B23] text-white shadow-2xs"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <form onSubmit={handleAddCategory} className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category..."
            className="px-3 py-1.5 rounded-lg bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#ED1B23] w-36"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-bold cursor-pointer"
          >
            Add
          </button>
        </form>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, slug, or category..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-medium focus:border-[#ED1B23] outline-none"
        />
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F8FC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#475569]">
                <th className="py-3 px-4 font-bold">Product</th>
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Card Type</th>
                <th className="py-3 px-4 font-bold">Pricing Tiers</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#64748B]">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#64748B]">
                    No products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#F7F8FC]/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getProductImage(prod.id, prod.imageUrl)}
                          alt={prod.name}
                          className="w-12 h-12 rounded-lg object-cover border border-[#E2E8F0] bg-[#F7F8FC] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#1E293B] truncate">
                            {prod.name}
                          </div>
                          <div className="text-[11px] font-mono text-[#64748B] truncate">
                            {prod.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#475569]">
                      {prod.category}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-[#F7F8FC] border border-[#E2E8F0] text-[11px] font-semibold">
                        Type {prod.cardType || 2} ({prod.type})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#475569]">
                      {prod.type === "contact"
                        ? "Custom Quote"
                        : `${prod.pricing?.length || 0} rows • ${prod.attributes?.length || 0} attrs`}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prod.isActive !== false
                            ? "bg-emerald-50 text-[#247A45]"
                            : "bg-neutral-100 text-[#64748B]"
                        }`}
                      >
                        {prod.isActive !== false ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(prod)}
                          className="p-2 rounded-lg border border-[#E2E8F0] hover:border-[#ED1B23] hover:text-[#ED1B23] transition-colors cursor-pointer"
                          title="Edit product"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(prod)}
                          className="p-2 rounded-lg border border-[#E2E8F0] hover:border-[#ED1B23] hover:bg-[#FFF2F2] text-[#ED1B23] transition-colors cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Editor Modal — Light Theme */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-[#E2E8F0]">
            <div className="px-6 py-4 bg-[#F7F8FC] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  {isNew ? "Create New Product" : `Edit Product: ${form.name}`}
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  Configure product image, attributes, card layout, and pricing matrix
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] hover:border-[#ED1B23] text-[#475569] hover:text-[#ED1B23] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {feedback?.type === "error" && (
                <div className="p-3 rounded-xl bg-[#FFF2F2] border border-[#FCD6D8] text-xs font-semibold text-[#ED1B23]">
                  {feedback.text}
                </div>
              )}

              {/* Basic Details + Image */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-5 space-y-2.5">
                  <CloudinaryUploader
                    label="Product Image"
                    hint="800 × 600 px • Ratio 4:3"
                    folder="printkit"
                    value={form.imageUrl || ""}
                    publicId={form.imagePublicId || ""}
                    onChange={(url, publicId) =>
                      setForm((prev) => ({
                        ...prev,
                        imageUrl: url,
                        imagePublicId: publicId,
                      }))
                    }
                    previewAspect="aspect-[4/3]"
                    objectFit="contain"
                  />
                  <div className="p-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-[11px] text-[#475569] space-y-0.5">
                    <div className="font-bold text-[#1E293B]">
                      Image Size &amp; Ratio Guide
                    </div>
                    <div>
                      Recommended Size: <strong className="text-[#1E293B]">800 × 600 px</strong> (or 1200 × 900 px)
                    </div>
                    <div>
                      Aspect Ratio: <strong className="text-[#ED1B23]">4:3</strong> • Fits full product card with no cropping
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#1E293B] mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="e.g. Premium Visiting Cards"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-medium outline-none focus:border-[#ED1B23]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1E293B] mb-1">
                        Slug ID {isNew ? "(auto if blank)" : "(locked)"}
                      </label>
                      <input
                        type="text"
                        disabled={!isNew}
                        value={form.id}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, id: e.target.value }))
                        }
                        placeholder="e.g. business-cards"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-mono outline-none focus:border-[#ED1B23] disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#1E293B] mb-1">
                        Category *
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, category: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-semibold outline-none focus:border-[#ED1B23]"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1E293B] mb-1">
                        Pricing Mode
                      </label>
                      <select
                        value={form.type}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            type: e.target.value as "configurable" | "contact",
                            cardType: e.target.value === "contact" ? 6 : prev.cardType,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-semibold outline-none focus:border-[#ED1B23]"
                      >
                        <option value="configurable">Configurable Price Calculator</option>
                        <option value="contact">Contact / Custom Quote Only</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">
                      Storefront Card Layout
                    </label>
                    <select
                      value={form.cardType ?? 2}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          cardType: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs font-semibold outline-none focus:border-[#ED1B23]"
                    >
                      {CARD_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#1E293B] mb-1">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={form.sortOrder ?? 0}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            sortOrder: parseInt(e.target.value, 10) || 0,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#ED1B23]"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1E293B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isActive !== false}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              isActive: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-[#ED1B23]"
                        />
                        <span>Visible on storefront</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Short product description..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] text-xs outline-none focus:border-[#ED1B23]"
                />
              </div>

              {/* Attributes Builder */}
              {form.type === "configurable" && (
                <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E293B]">
                        Selectable Attributes ({form.attributes?.length || 0})
                      </h4>
                      <p className="text-[11px] text-[#64748B]">
                        Define dropdowns like Size, Quantity, Lamination, or Printing Side.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addAttribute}
                      className="px-3 py-1.5 rounded-lg bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Attribute
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {(form.attributes || []).map((attr, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#F7F8FC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                      >
                        <input
                          type="text"
                          value={attr.name}
                          onChange={(e) =>
                            updateAttribute(idx, { name: e.target.value })
                          }
                          placeholder="Label (e.g. Lamination)"
                          className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                        />
                        <input
                          type="text"
                          value={attr.key}
                          onChange={(e) =>
                            updateAttribute(idx, { key: e.target.value })
                          }
                          placeholder="Key (e.g. lamination)"
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono"
                        />
                        <select
                          value={attr.type}
                          onChange={(e) =>
                            updateAttribute(idx, {
                              type: e.target.value as ProductAttribute["type"],
                            })
                          }
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                        >
                          <option value="select">Select</option>
                          <option value="number">Number</option>
                          <option value="text">Text</option>
                        </select>
                        <input
                          type="text"
                          value={(attr.options || []).join(", ")}
                          onChange={(e) =>
                            updateAttribute(idx, {
                              options: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Comma-separated options (e.g. Glossy, Matt)"
                          className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                        />
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeAttribute(idx)}
                            className="p-1.5 rounded-lg text-[#ED1B23] hover:bg-[#FFF2F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pricing Matrix Editor */}
              {form.type === "configurable" && (
                <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E293B]">
                        Pricing Matrix ({form.pricing?.length || 0} combinations)
                      </h4>
                      <p className="text-[11px] text-[#64748B]">
                        Set INR prices for each combination of attribute selections.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={generatePricingMatrix}
                        className="px-3 py-1.5 rounded-lg bg-[#FFF2F2] border border-[#FCD6D8] text-[#ED1B23] hover:bg-[#ED1B23] hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Auto-Generate Matrix
                      </button>
                      <button
                        type="button"
                        onClick={addPricingRow}
                        className="px-3 py-1.5 rounded-lg bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Row
                      </button>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto border border-[#E2E8F0] rounded-xl divide-y divide-neutral-100">
                    {(form.pricing || []).length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#64748B]">
                        No pricing rows yet. Click &ldquo;Auto-Generate Matrix&rdquo; or &ldquo;Add Row&rdquo;.
                      </div>
                    ) : (
                      (form.pricing || []).map((row, rIdx) => (
                        <div
                          key={rIdx}
                          className="p-2.5 flex flex-wrap items-center gap-2 bg-white hover:bg-[#F7F8FC]/60"
                        >
                          <div className="flex-1 flex flex-wrap items-center gap-1.5 min-w-[200px]">
                            {(form.attributes || [])
                              .filter((a) => a.type === "select")
                              .map((attr) => (
                                <select
                                  key={attr.key}
                                  value={row.selections[attr.key] || ""}
                                  onChange={(e) =>
                                    updatePricingRow(rIdx, {
                                      selections: {
                                        ...row.selections,
                                        [attr.key]: e.target.value,
                                      },
                                    })
                                  }
                                  className="px-2 py-1 rounded-md bg-[#F7F8FC] border border-[#E2E8F0] text-[11px] font-medium"
                                >
                                  <option value="">{attr.name}</option>
                                  {(attr.options || []).map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#475569]">₹</span>
                            <input
                              type="number"
                              value={row.price ?? 0}
                              onChange={(e) =>
                                updatePricingRow(rIdx, {
                                  price: Number(e.target.value) || 0,
                                })
                              }
                              className="w-24 px-2 py-1 rounded-md bg-white border border-[#E2E8F0] text-xs font-bold text-[#1E293B]"
                            />
                            <select
                              value={row.priceType || "fixed"}
                              onChange={(e) =>
                                updatePricingRow(rIdx, {
                                  priceType: e.target.value as ProductPrice["priceType"],
                                })
                              }
                              className="px-2 py-1 rounded-md bg-[#F7F8FC] border border-[#E2E8F0] text-[11px]"
                            >
                              <option value="fixed">Fixed</option>
                              <option value="per-unit">Per Unit</option>
                              <option value="starting">Starting</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removePricingRow(rIdx)}
                              className="p-1 text-[#ED1B23] hover:bg-[#FFF2F2] rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#1E293B] hover:bg-[#F7F8FC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#ED1B23] hover:bg-[#C51017] text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? "Saving..." : "Save Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
