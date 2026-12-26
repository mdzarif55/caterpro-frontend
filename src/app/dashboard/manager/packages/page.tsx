"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, Skeleton } from "@/components/ui/card";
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

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("650");
  const [minimumGuests, setMinimumGuests] = useState("50");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([createEmptyMenuItem()]);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      apiRequest<CateringPackage[]>("/packages/manager/my-packages", { auth: true }),
      apiRequest<Category[]>("/categories"),
    ])
      .then(([pkgRes, catRes]) => {
        setPackages(pkgRes.data);
        setCategories(catRes.data);
        if (!categoryId && catRes.data[0]?.id) {
          setCategoryId(catRes.data[0].id);
        }
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "Load failed"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategoryId(categories[0]?.id || "");
    setImage("");
    setPricePerPerson("650");
    setMinimumGuests("50");
    setAdditionalInfo("");
    setIsPublished(true);
    setMenuItems([createEmptyMenuItem()]);
    setShowForm(false);
  };

  const openEdit = (pkg: CateringPackage) => {
    setEditingId(pkg.id);
    setName(pkg.name);
    setDescription(pkg.description);
    setCategoryId(pkg.categoryId);
    setImage(pkg.image);
    setPricePerPerson(String(pkg.pricePerPerson));
    setMinimumGuests(String(pkg.minimumGuests));
    setAdditionalInfo(pkg.additionalInfo || "");
    setIsPublished(pkg.isPublished);
    setMenuItems(pkg.menuItems.length ? pkg.menuItems : [createEmptyMenuItem()]);
    setShowForm(true);
  };

  const updateMenuItem = (id: string, patch: Partial<MenuItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const removeMenuItem = (id: string) => {
    setMenuItems((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMenu = menuItems.map((m) => ({
      ...m,
      image: m.image?.trim() || undefined,
    }));

    setSaving(true);
    try {
      const payload = {
        name,
        description,
        categoryId,
        image,
        pricePerPerson: Number(pricePerPerson),
        minimumGuests: Number(minimumGuests),
        additionalInfo,
        isPublished,
        menuItems: cleanedMenu,
      };

      if (editingId) {
        await apiRequest(`/packages/${editingId}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Package updated");
      } else {
        await apiRequest("/packages", {
          method: "POST",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Package published!");
      }
      resetForm();
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save package");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Archive this package? Existing bookings will remain preserved.")) return;
    try {
      await apiRequest(`/packages/${id}`, { method: "DELETE", auth: true });
      toast.success("Package archived");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not archive package");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#102b24]">Packages & Menu Builder</h1>
          <p className="mt-1 text-sm text-[#777d77]">
            Create fixed-price catering packages and build their complete included menus inline.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" />
            New Package
          </Button>
        )}
      </div>

      {/* Inline Package + Dynamic Menu Builder Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#c6a46c]/50 bg-white p-6 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#eae8e1] pb-4">
            <h2 className="font-display text-2xl text-[#102b24]">
              {editingId ? "Edit Catering Package" : "Create Catering Package"}
            </h2>
            <button type="button" onClick={resetForm} className="text-[#777d77] hover:text-[#252a27] cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Package Name</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Royal Shahi Wedding Feast" />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Price Per Person (BDT)</Label>
              <Input type="number" required min={50} value={pricePerPerson} onChange={(e) => setPricePerPerson(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Minimum Guest Count</Label>
              <Input type="number" required min={5} value={minimumGuests} onChange={(e) => setMinimumGuests(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Cover Image URL (HTTPS)</Label>
            <Input type="url" required value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://images.unsplash.com/..." />
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea required minLength={20} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the culinary experience, presentation, and service style..." />
          </div>

          {/* Dynamic Inline Menu Builder */}
          <div className="rounded-xl border border-[#eae8e1] bg-[#faf8f3] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg text-[#102b24]">Menu Builder</h3>
                <p className="text-xs text-[#777d77]">Add dishes included in this fixed-price package.</p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setMenuItems((prev) => [...prev, createEmptyMenuItem()])}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Menu Item
              </Button>
            </div>

            <div className="space-y-3">
              {menuItems.map((item, idx) => (
                <div key={item.id} className="rounded-xl border border-[#eae8e1] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#173d32]">Dish #{idx + 1}</span>
                    {menuItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMenuItem(item.id)}
                        className="text-xs text-[#d94b4b] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <Input
                      required
                      placeholder="Dish name"
                      value={item.name}
                      onChange={(e) => updateMenuItem(item.id, { name: e.target.value })}
                    />
                    <Select
                      value={item.foodCategory}
                      onChange={(e) =>
                        updateMenuItem(item.id, { foodCategory: e.target.value as FoodCategory })
                      }
                    >
                      {FOOD_CATEGORIES.map((fc) => (
                        <option key={fc} value={fc}>{fc}</option>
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
                    placeholder="Short dish description..."
                    value={item.description}
                    onChange={(e) => updateMenuItem(item.id, { description: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Additional Information (Optional)</Label>
            <Textarea rows={2} value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} placeholder="Setup details, chafing dishes, staff notes..." />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#252a27] cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#173d32]"
            />
            Publish package immediately on the marketplace
          </label>

          <div className="flex justify-end gap-3 border-t border-[#eae8e1] pt-4">
            <Button type="button" variant="secondary" onClick={resetForm}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Package" : "Create Package"}
            </Button>
          </div>
        </form>
      )}

      {/* Package Grid */}
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<Plus className="h-6 w-6" />}
          title="No packages yet"
          description="Create your first catering package and showcase your signature menu to customers."
          action={<Button onClick={() => setShowForm(true)}>Create First Package</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.id} className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white flex flex-col">
              <div className="relative aspect-[16/10] bg-[#faf8f3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pkg.image} alt={pkg.name} className="h-full w-full object-cover" />
                <div className="absolute right-3 top-3">
                  <Badge className={pkg.isPublished ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-stone-100 text-stone-600 border-stone-200"}>
                    {pkg.isPublished ? "Published" : "Hidden"}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-[#777d77]">{pkg.category?.name}</p>
                <h3 className="mt-1 font-display text-xl text-[#102b24]">{pkg.name}</h3>
                <p className="mt-2 text-sm font-semibold text-[#173d32]">
                  {formatBDT(pkg.pricePerPerson)} / person · Min {pkg.minimumGuests}
                </p>
                <p className="mt-1 text-xs text-[#777d77]">{pkg.menuItems.length} menu item(s)</p>
                <div className="mt-auto flex gap-2 pt-4">
                  <Button size="sm" variant="secondary" className="flex-1" onClick={() => openEdit(pkg)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" className="text-[#d94b4b] hover:bg-rose-50" onClick={() => handleDelete(pkg.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
