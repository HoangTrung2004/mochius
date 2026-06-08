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
import type { SupplierDto } from "@/types/entities";
import { supplierSchema, type SupplierInput } from "@/validations/supplier";

const emptySupplier: SupplierInput = {
  name: "",
  phone: "",
  email: "",
  address: "",
  note: ""
};

export function SuppliersPage() {
  const { user } = useAppStore();
  const [editingSupplier, setEditingSupplier] = useState<SupplierDto | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const suppliersState = useApiData<SupplierDto[]>("/api/suppliers");
  const form = useForm<SupplierInput>({
    resolver: zodResolver(supplierSchema),
    defaultValues: emptySupplier
  });

  function editSupplier(supplier: SupplierDto) {
    setEditingSupplier(supplier);
    setMessage(null);
    setError(null);
    form.reset({
      name: supplier.name,
      phone: supplier.phone ?? "",
      email: supplier.email ?? "",
      address: supplier.address ?? "",
      note: supplier.note ?? ""
    });
  }

  function resetForm() {
    setEditingSupplier(null);
    setMessage(null);
    setError(null);
    form.reset(emptySupplier);
  }

  async function submitSupplier(values: SupplierInput) {
    setMessage(null);
    setError(null);
    try {
      const url = editingSupplier ? `/api/suppliers/${editingSupplier.id}` : "/api/suppliers";
      const method = editingSupplier ? "PATCH" : "POST";
      await apiClient<SupplierDto>(url, {
        method,
        body: JSON.stringify(values)
      });
      setMessage(editingSupplier ? "Da cap nhat nha cung cap" : "Da tao nha cung cap");
      setEditingSupplier(null);
      form.reset(emptySupplier);
      await suppliersState.reload();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Khong the luu nha cung cap");
    }
  }

  async function deleteSupplier(supplier: SupplierDto) {
    if (user?.role !== "ADMIN") return;
    if (!window.confirm(`Xoa nha cung cap ${supplier.name}?`)) return;
    setMessage(null);
    setError(null);
    try {
      await apiClient<boolean>(`/api/suppliers/${supplier.id}`, { method: "DELETE" });
      await suppliersState.reload();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Khong the xoa nha cung cap");
    }
  }

  const columns: ColumnDef<SupplierDto>[] = [
    {
      id: "supplier",
      header: "Nha cung cap",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">{row.original.code}</p>
        </div>
      )
    },
    { id: "phone", header: "Dien thoai", accessorFn: (row) => row.phone ?? "-" },
    { id: "email", header: "Email", accessorFn: (row) => row.email ?? "-" },
    { id: "address", header: "Dia chi", accessorFn: (row) => row.address ?? "-" },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="icon" onClick={() => editSupplier(row.original)} aria-label="Sua">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => void deleteSupplier(row.original)}
            disabled={user?.role !== "ADMIN"}
            aria-label="Xoa"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageHeader title="Nha cung cap" description="Quan ly nguon nhap hang" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <section>
          {suppliersState.error ? <p className="mb-3 text-sm text-destructive">{suppliersState.error}</p> : null}
          {error ? <p className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <DataTable columns={columns} data={suppliersState.data ?? []} />
        </section>
        <Card>
          <CardHeader>
            <CardTitle>{editingSupplier ? "Cap nhat nha cung cap" : "Tao nha cung cap"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(submitSupplier)}>
              <div className="space-y-2">
                <Label>Ten NCC</Label>
                <Input {...form.register("name")} />
                {form.formState.errors.name ? (
                  <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                ) : null}
              </div>
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Dien thoai</Label>
                  <Input {...form.register("phone")} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" {...form.register("email")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Dia chi</Label>
                <Input {...form.register("address")} />
              </div>
              <div className="space-y-2">
                <Label>Ghi chu</Label>
                <Textarea {...form.register("note")} />
              </div>
              {message ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
              <div className="flex gap-2">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  <Save className="h-4 w-4" />
                  Luu
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  <X className="h-4 w-4" />
                  Moi
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
