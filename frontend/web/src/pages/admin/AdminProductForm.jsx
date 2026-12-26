import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createProduct,
  fetchProductCategories,
  updateProduct,
  fetchProduct,
} from "../../api/adminProducts";

const CUSTOM_CATEGORY_VALUE = "__custom_category__";

const FALLBACK_CATEGORIES = [
  "Networking equipment",
  "Computers",
  "Laptops",
  "Printers",
  "IT Accessories",
  "Software",
  "Storage",
  "Electronic Appliances",
  "Furniture",
  "Stationary",
];

function normalizeCategory(value) {
  return value.trim().replace(/\s+/g, " ");
}

function mergeCategories(...categoryGroups) {
  const seen = new Set();
  const categories = [];

  categoryGroups.flat().forEach((category) => {
    const name =
      typeof category === "string" ? category : category?.name || "";
    const normalized = normalizeCategory(name);
    const key = normalized.toLowerCase();

    if (!normalized || seen.has(key)) return;

    seen.add(key);
    categories.push(normalized);
  });

  return categories.sort((a, b) => a.localeCompare(b));
}

export default function AdminProductForm({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEdit = mode === "edit";

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: 0,
    sku: "",
    segment: "CONSUMER",
    category: "",
  });

  const [newCategory, setNewCategory] = useState("");
  const [categoryOptions, setCategoryOptions] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [existingImages, setExistingImages] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const data = await fetchProductCategories();
        if (!isMounted) return;

        setCategoryOptions((current) =>
          mergeCategories(FALLBACK_CATEGORIES, current, data),
        );
      } catch {
        // Keep the fallback list available if the category lookup fails.
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // load product when editing
  useEffect(() => {
    if (!isEdit || !id) return;

    async function loadProduct() {
      try {
        const data = await fetchProduct(id);

        // ensure we don't lose missing fields
        setForm({
          name: data.name || "",
          description: data.description || "",
          price: data.price || "",
          stock: Number(data.stock || 0),
          sku: data.sku || "",
          segment: data.segment || "CONSUMER",
          category: data.category || "",
        });

        if (data.category) {
          setCategoryOptions((current) => mergeCategories(current, data.category));
        }

        // Load existing images for editing
        if (data.images && data.images.length > 0) {
          setExistingImages(data.images);
        }
      } catch (err) {
        setError("Failed to load product");
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [isEdit, id]);

  function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });
  }

  async function handleImageChange(e) {
    const files = Array.from(e.target.files);

    if (files.length === 0) return;

    setIsProcessingImages(true);

    try {
      const base64List = await Promise.all(files.map((file) => toBase64(file)));

      // Add new images to existing ones
      setPreview((prev) => [...prev, ...base64List]);
      setImageFiles((prev) => [...prev, ...base64List]);
    } catch (error) {
      console.error("Error processing images:", error);
      setError("Failed to process images");
    } finally {
      setIsProcessingImages(false);
    }
  }

  // Remove image from preview and files
  const removeImage = (index) => {
    const newPreview = preview.filter((_, i) => i !== index);
    const newImageFiles = imageFiles.filter((_, i) => i !== index);
    setPreview(newPreview);
    setImageFiles(newImageFiles);
  };

  // Remove existing image (for edit mode)
  const removeExistingImage = (publicId) => {
    const newExistingImages = existingImages.filter(
      (img) => img.publicId !== publicId,
    );
    setExistingImages(newExistingImages);
  };

  // Count total images
  const totalImagesCount = () => {
    return existingImages.length + preview.length;
  };

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: ["price", "stock"].includes(name) ? Number(value) : value,
    }));
  }

  function adjustStock(delta) {
    setForm((prev) => ({
      ...prev,
      stock: Math.max(0, Number(prev.stock || 0) + delta),
    }));
  }

  function handleCategoryChange(e) {
    const { value } = e.target;

    setForm((prev) => ({
      ...prev,
      category: value,
    }));

    if (value !== CUSTOM_CATEGORY_VALUE) {
      setNewCategory("");
    }
  }

  function applyCustomCategory(value) {
    const category = normalizeCategory(value);

    if (!category) {
      setForm((prev) => ({ ...prev, category: "" }));
      setNewCategory("");
      return "";
    }

    setCategoryOptions((current) => mergeCategories(current, category));
    setForm((prev) => ({ ...prev, category }));
    setNewCategory("");

    return category;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Prevent submission if images are still being processed
    if (isProcessingImages) {
      setError("Please wait for images to finish processing");
      return;
    }

    const selectedCategory =
      form.category === CUSTOM_CATEGORY_VALUE
        ? normalizeCategory(newCategory)
        : normalizeCategory(form.category);

    if (!selectedCategory) {
      setError("Please select or enter a category");
      return;
    }

    setSaving(true);
    setError("");
    const payload = {
      ...form,
      category: selectedCategory,
      images: imageFiles, // base64 list for new images
      existingImages: existingImages, // existing images for edit mode
    };
    try {
      if (isEdit) {
        await updateProduct(id, payload);
      } else {
        await createProduct(payload);
      }

      navigate("/admin/products", { replace: true });
    } catch (err) {
      setError("Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="px-4 py-10 text-center text-sm text-slate-600 dark:text-slate-400">
        Loading product...
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-2 py-4 sm:px-4">
      <div>
        <span className="signal-chip">Catalogue Editor</span>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          {isEdit ? "Edit Product" : "Create Product"}
        </h2>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300/70 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="spatial-glass space-y-4 rounded-2xl p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Product Name
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Product name"
            className="spatial-input"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Key specifications and warranty details"
            className="spatial-input"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Price (₹)
            </label>
            <input
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              placeholder="0"
              className="spatial-input tabular-nums"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              SKU Code
            </label>
            <input
              name="sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="SKU-001"
              className="spatial-input font-mono"
            />
          </div>
        </div>

        <div className="panel-muted space-y-2 p-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Stock quantity
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustStock(-1)}
              className="btn-spatial-secondary h-10 w-10 shrink-0 text-lg font-semibold"
              aria-label="Decrease stock"
            >
              -
            </button>
            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              className="spatial-input text-center tabular-nums"
              required
            />
            <button
              type="button"
              onClick={() => adjustStock(1)}
              className="btn-spatial-secondary h-10 w-10 shrink-0 text-lg font-semibold"
              aria-label="Increase stock"
            >
              +
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Customers can only add quantities that are available in stock.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Category
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleCategoryChange}
            className="spatial-input"
            required
          >
            <option value="">Select Category</option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value={CUSTOM_CATEGORY_VALUE}>+ Add New Category</option>
          </select>
          {form.category === CUSTOM_CATEGORY_VALUE && (
            <input
              type="text"
              placeholder="Enter new category name"
              className="spatial-input"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onBlur={(e) => applyCustomCategory(e.target.value)}
              autoFocus
            />
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Segment
          </label>
          <select
            name="segment"
            value={form.segment}
            onChange={handleChange}
            className="spatial-input disabled:opacity-60"
            disabled={isEdit}
            required
          >
            <option value="CONSUMER">Consumer (Private Users)</option>
            <option value="COMMERCIAL">Commercial (Govt Users)</option>
          </select>
          {isEdit && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Product segment cannot be changed after creation.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Product Images
          </label>

          <div className="space-y-4">
            <div className="rounded-xl border border-dashed border-slate-300 p-4 transition-colors hover:border-[#145b7d] dark:border-white/10 dark:hover:border-amber-400/60">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                disabled={isProcessingImages}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-[#f4f6f8] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#0c1d2c] hover:file:bg-[#eaedf1] dark:text-slate-300 dark:file:bg-[#12273a] dark:file:text-amber-300"
              />

              {isProcessingImages && (
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-[#145b7d] dark:border-amber-400" />
                  Processing images...
                </div>
              )}
            </div>

            {isEdit && existingImages.length > 0 && (
              <div>
                <h4 className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                  Existing Images
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {existingImages.map((image, index) => (
                    <div key={image.publicId} className="group relative">
                      <img
                        src={image.url}
                        alt={`Existing ${index + 1}`}
                        className="h-20 w-full rounded-lg border border-slate-200 object-cover dark:border-white/10"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(image.publicId)}
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white opacity-0 transition-opacity hover:bg-red-700 group-hover:opacity-100"
                        title="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {preview.length > 0 && (
              <div>
                <h4 className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                  New Images
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {preview.map((img, i) => (
                    <div key={`new-${i}`} className="group relative">
                      <img
                        src={img}
                        alt={`New preview ${i + 1}`}
                        className="h-20 w-full rounded-lg border border-slate-200 object-cover dark:border-white/10"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white opacity-0 transition-opacity hover:bg-red-700 group-hover:opacity-100"
                        title="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {totalImagesCount()} image{totalImagesCount() !== 1 ? "s" : ""} total
              {totalImagesCount() > 0 && (
                <span className="ml-2 text-[#145b7d] dark:text-amber-300">
                  ({existingImages.length} existing, {preview.length} new)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-end gap-3 border-t border-slate-900/10 pt-4 dark:border-white/10 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="btn-spatial-secondary px-5 py-2.5 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || isProcessingImages}
            className="btn-spatial-primary px-6 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : isProcessingImages
                ? "Processing Images..."
                : isEdit
                  ? "Save Changes"
                  : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
