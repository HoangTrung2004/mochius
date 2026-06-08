"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api-client";
import { useApiData } from "@/hooks/use-api-data";
import { useAppStore } from "@/store/app-store";
import type { CategoryDto } from "@/types/entities";
import { categorySchema, type CategoryInput } from "@/validations/category";

const emptyCategory: CategoryInput = {
  name: "",
  slug: "",
  description: ""
};

export function CategoriesPage() {
  const { user } = useAppStore();
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const categoriesState = useApiData<CategoryDto[]>("/api/categories");
  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: emptyCategory
  });

  function editCategory(category: CategoryDto) {
    setEditingCategory(category);
    form.reset({
      name: category.name,
      slug: category.slug,
      description: category.description ?? ""
    });
  }

  function resetForm() {
    setEditingCategory(null);
    form.reset(emptyCategory);
  }

  async function submitCategory(values: CategoryInput) {
    const url = editingCategory ? `/api/categories/${editingCategory.id}` : "/api/categories";
    const method = editingCategory ? "PATCH" : "POST";
    await apiClient<CategoryDto>(url, {
      method,
      body: JSON.stringify(values)
    });
    setMessage(editingCategory ? "Đã cập nhật danh mục" : "Đã tạo danh mục");
    resetForm();
    await categoriesState.reload();
  }

  async function deleteCategory(category: CategoryDto) {
    if (user?.role !== "ADMIN") return;
    if (!window.confirm(`Xóa danh mục ${category.name}?`)) return;
    await apiClient<boolean>(`/api/categories/${category.id}`, { method: "DELETE" });
    await categoriesState.reload();
  }

  const columns: ColumnDef<CategoryDto>[] = [
    { header: "Tên", accessorKey: "name" },
    { header: "Slug", accessorKey: "slug" },
    {
      header: "Mô tả",
      cell: ({ row }) => row.original.description ?? "-"
    },
    {
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="icon" onClick={() => editCategory(row.original)} aria-label="Sửa">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => void deleteCategory(row.original)}
            disabled={user?.role !== "ADMIN"}
            aria-label="Xóa"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageHeader title="Danh mục" description="Quản lý nhóm sản phẩm" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          {categoriesState.error ? <p className="mb-3 text-sm text-destructive">{categoriesState.error}</p> : null}
          <DataTable columns={columns} data={categoriesState.data ?? []} />
        </section>
        <Card>
          <CardHeader>
            <CardTitle>{editingCategory ? "Cập nhật danh mục" : "Tạo danh mục"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(submitCategory)}>
              <div className="space-y-2">
                <Label>Tên danh mục</Label>
                <Input {...form.register("name")} />
                {form.formState.errors.name ? <p className="text-xs text-destructive">{form.formState.errors.name.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input {...form.register("slug")} />
              </div>
              <div className="space-y-2">
                <Label>Mô tả</Label>
                <Textarea {...form.register("description")} />
              </div>
              {message ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
              <div className="flex gap-2">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  <Save className="h-4 w-4" />
                  Lưu
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  <X className="h-4 w-4" />
                  Mới
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
