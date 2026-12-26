"use client";

import { Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import type { CateringPackage, Category, FoodCategory, MenuItem } from "@/types";

const FOOD_CATEGORIES: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
];

function createEmptyMenuItem(): MenuItem {
  return {
    id: crypto.randomUUID(),
    name: "",
    image: "",
    description: "",
    foodCategory: "Main Course",
  };
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Edit modal state
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minimumGuests, setMinimumGuests] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    Promise.all([
      apiRequest<CateringPackage[]>(`/packages/admin/all${q}`, { auth: true }),
      apiRequest<Category[]>("/categories?includeInactive=true"),
    ])
      .then(([pkgRes, catRes]) => {
        setPackages(pkgRes.data);
        setCategories(catRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openEdit = (pkg: CateringPackage) => {
    setEditing(pkg);
    setName(pkg.name);
    setDescription(pkg.description);
    setCategoryId(pkg.categoryId);
    setImage(pkg.image);
    setPricePerPerson(String(pkg.pricePerPerson));
    setMinimumGuests(String(pkg.minimumGuests));
    setAdditionalInfo(pkg.additionalInfo || "");
    setIsPublished(pkg.isPublished);
    setIsFeatured(pkg.isFeatured);
    setMenuItems(pkg.menuItems?.length ? pkg.menuItems : [createEmptyMenuItem()]);
  };

  const updateMenuItem = (id: string, patch: Partial<MenuItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const removeMenuItem = (id: string) => {
    setMenuItems((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const cleanedMenu = menuItems.map((m) => ({
        ...m,
        image: m.image?.trim() || undefined,
      }));
      await apiRequest(`/packages/${editing.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name,
          description,
          categoryId,
          image,
          pricePerPerson: Number(pricePerPerson),
          minimumGuests: Number(minimumGuests),
          additionalInfo,
          isPublished,
          isFeatured,
          menuItems: cleanedMenu,
        }),
      });
      toast.success("Package updated successfully!");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update package");
    } finally {
      setSaving(false);
    }
  };

  const toggleField = async (pkg: CateringPackage, field: "isPublished" | "isFeatured") => {
    try {
      await apiRequest(`/packages/${pkg.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ [field]: !pkg[field] }),
      });
      toast.success("Package updated");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const archive = async (id: string) => {
    if (!confirm("Archive this package? Historical booking records will stay intact.")) return;
    try {
      await apiRequest(`/packages/${id}`, { method: "DELETE", auth: true });
      toast.success("Package archived");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Archive failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#102b24]">Package Moderation</h1>
          <p className="mt-1 text-sm text-[#777d77]">
            Edit package details & menus, manage visibility, featured placement, or archive packages.
          </p>
        </div>
        <div className="flex gap-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="Search package..."
            className="w-56"
          />
          <Button variant="secondary" onClick={load}>
            Search
          </Button>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Package</th>
                  <th className="px-5 py-3.5 font-medium">Partner</th>
                  <th className="px-5 py-3.5 font-medium">Price</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae8e1]">
                {packages.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#252a27]">{p.name}</p>
                      <p className="text-xs text-[#777d77]">
                        {p.category?.name} · {p.menuItems?.length ?? 0} dish(es)
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {p.manager?.businessName || p.manager?.name}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#173d32]">
                      {formatBDT(p.pricePerPerson)}
                    </td>
                    <td className="px-5 py-4 space-x-1.5">
                      <Badge
                        className={
                          p.isPublished
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-stone-100 text-stone-600 border-stone-200"
                        }
                      >
                        {p.isArchived ? "Archived" : p.isPublished ? "Published" : "Hidden"}
                      </Badge>
                      {p.isFeatured && (
                        <Badge className="bg-[#c6a46c]/20 text-[#102b24] border-[#c6a46c]/40">
                          Featured
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                      {!p.isArchived && (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => openEdit(p)}>
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => toggleField(p, "isFeatured")}
                            title={p.isFeatured ? "Unfeature" : "Feature"}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                p.isFeatured ? "fill-[#c6a46c] text-[#c6a46c]" : ""
                              }`}
                            />
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => toggleField(p, "isPublished")}
                            title={p.isPublished ? "Hide" : "Publish"}
                          >
                            {p.isPublished ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-[#d94b4b]"
                            onClick={() => archive(p.id)}
                            title="Archive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Package Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-3xl rounded-2xl border border-[#eae8e1] bg-white p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eae8e1] pb-4">
              <div>
                <h2 className="font-display text-2xl text-[#102b24]">Edit Package</h2>
                <p className="text-xs text-[#777d77]">
                  Partner: {editing.manager?.businessName || editing.manager?.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-[#777d77] hover:bg-[#faf8f3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Package Name</Label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Price Per Person (BDT)</Label>
                <Input
                  type="number"
                  required
                  min={50}
                  value={pricePerPerson}
                  onChange={(e) => setPricePerPerson(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Minimum Guests</Label>
                <Input
                  type="number"
                  required
                  min={5}
                  value={minimumGuests}
                  onChange={(e) => setMinimumGuests(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Cover Image URL (HTTPS)</Label>
              <Input
                type="url"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                required
                minLength={20}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Inline Menu Builder */}
            <div className="rounded-xl border border-[#eae8e1] bg-[#faf8f3] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg text-[#102b24]">Included Menu Items</h3>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setMenuItems((prev) => [...prev, createEmptyMenuItem()])}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Dish
                </Button>
              </div>

              <div className="space-y-3">
                {menuItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#eae8e1] bg-white p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#173d32]">
                        Dish #{idx + 1}
                      </span>
                      {menuItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMenuItem(item.id)}
                          className="text-xs text-[#d94b4b] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                      <Input
                        required
                        placeholder="Dish name"
                        value={item.name}
                        onChange={(e) => updateMenuItem(item.id, { name: e.target.value })}
                      />
                      <Select
                        value={item.foodCategory}
                        onChange={(e) =>
                          updateMenuItem(item.id, {
                            foodCategory: e.target.value as FoodCategory,
                          })
                        }
                      >
                        {FOOD_CATEGORIES.map((fc) => (
                          <option key={fc} value={fc}>
                            {fc}
                          </option>
                        ))}
                      </Select>
                      <Input
                        type="url"
                        placeholder="Optional image URL"
                        value={item.image || ""}
                        onChange={(e) => updateMenuItem(item.id, { image: e.target.value })}
                      />
                    </div>
                    <Input
                      required
                      placeholder="Short description..."
                      value={item.description}
                      onChange={(e) =>
                        updateMenuItem(item.id, { description: e.target.value })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Additional Info (Optional)</Label>
              <Textarea
                rows={2}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#173d32]"
                />
                Published
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#c6a46c]"
                />
                Featured on Homepage
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#eae8e1] pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
