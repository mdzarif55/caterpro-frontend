"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  const load = () => {
    setLoading(true);
    apiRequest<Category[]>("/categories?includeInactive=true")
      .then((res) => setCategories(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/categories", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ name, description, image, isActive: true }),
      });
      toast.success("Category created");
      setName("");
      setDescription("");
      setImage("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create category");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await apiRequest(`/categories/${id}`, { method: "DELETE", auth: true });
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete category");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Category Management</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Organize catering packages into curated event categories.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#eae8e1] bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div className="space-y-1.5">
          <Label>Category Name</Label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Wedding Catering" />
        </div>
        <div className="space-y-1.5">
          <Label>Image URL (HTTPS)</Label>
          <Input type="url" required value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://images.unsplash.com/..." />
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label>Description</Label>
          <Textarea required minLength={10} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="md:col-span-2 flex justify-end">
          <Button type="submit">
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>
      </form>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.id} className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
              <div className="aspect-[16/9] bg-[#faf8f3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
              </div>
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg text-[#102b24]">{cat.name}</h3>
                  <p className="text-xs text-[#777d77]">{cat.packageCount ?? 0} package(s)</p>
                </div>
                <Button size="sm" variant="ghost" className="text-[#d94b4b]" onClick={() => handleDelete(cat.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
