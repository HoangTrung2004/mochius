"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Save, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { PageHeader } from "@/components/page-header";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatDate, toDateInputValue } from "@/lib/utils";
import { useApiData } from "@/hooks/use-api-data";
import type { ProductDto, StockImportDto, SupplierDto } from "@/types/entities";
import { stockImportSchema, type StockImportInput } from "@/validations/stock-import";

function newImportCode() {
  return `NK-${Date.now()}`;
}

const emptyItem = {
  productId: "",
  quantity: 1,
  unitPrice: 0
};

export function StockImportsPage() {
  const [message, setMessage] = useState<string | null>(null);
  const importsState = useApiData<StockImportDto[]>("/api/stock-imports");
  const productsState = useApiData<ProductDto[]>("/api/products");
  const suppliersState = useApiData<SupplierDto[]>("/api/suppliers");
  const products = productsState.data ?? [];
  const suppliers = suppliersState.data ?? [];

  const form = useForm<StockImportInput>({
    resolver: zodResolver(stockImportSchema),
    defaultValues: {
      code: newImportCode(),
      supplierId: "",
      importDate: toDateInputValue(new Date()),
      note: "",
      items: [emptyItem]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchedItems = form.watch("items");
  const totalAmount = useMemo(
    () => watchedItems.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0),
    [watchedItems]
  );

  async function submitImport(values: StockImportInput) {
    await apiClient<StockImportDto>("/api/stock-imports", {
      method: "POST",
      body: JSON.stringify(values)
    });

    setMessage("Đã nhập kho và cập nhật tồn");
    form.reset({
      code: newImportCode(),
      supplierId: "",
      importDate: toDateInputValue(new Date()),
      note: "",
      items: [emptyItem]
    });
    await Promise.all([importsState.reload(), productsState.reload()]);
  }

  const columns: ColumnDef<StockImportDto>[] = [
    {
      header: "Phiếu nhập",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.code}</p>
          <p className="text-xs text-muted-foreground">{formatDate(row.original.importDate)}</p>
        </div>
      )
    },
    { header: "Nhà cung cấp", accessorKey: "supplierName" },
    {
      header: "Sản phẩm",
      cell: ({ row }) => row.original.items.length
    },
    {
      header: "Tổng tiền",
      cell: ({ row }) => formatCurrency(row.original.totalAmount)
    },
    {
      header: "Ghi chú",
      cell: ({ row }) => row.original.note ?? "-"
    }
  ];

  return (
    <>
      <PageHeader title="Nhập kho" description="Tạo phiếu nhập và cộng tồn kho tự động" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_430px]">
        <section>
          {importsState.error ? <p className="mb-3 text-sm text-destructive">{importsState.error}</p> : null}
          <DataTable columns={columns} data={importsState.data ?? []} />
        </section>
        <Card>
          <CardHeader>
            <CardTitle>Phiếu nhập mới</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(submitImport)}>
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Mã phiếu</Label>
                  <Input {...form.register("code")} />
                </div>
                <div className="space-y-2">
                  <Label>Ngày nhập</Label>
                  <Input type="date" {...form.register("importDate")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Nhà cung cấp</Label>
                <NativeSelect {...form.register("supplierId")}>
                  <option value="">Chọn nhà cung cấp</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Sản phẩm nhập</Label>
                  <Button type="button" variant="outline" size="sm" onClick={() => append(emptyItem)}>
                    <Plus className="h-4 w-4" />
                    Dòng
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <div key={field.id} className="grid gap-2 rounded-md border p-3">
                    <NativeSelect {...form.register(`items.${index}.productId`)}>
                      <option value="">Chọn sản phẩm</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.sku} - {product.name}
                        </option>
                      ))}
                    </NativeSelect>
                    <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                      <Input type="number" min="1" {...form.register(`items.${index}.quantity`)} />
                      <Input type="number" min="0" {...form.register(`items.${index}.unitPrice`)} />
                      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} aria-label="Xóa dòng">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label>Ghi chú</Label>
                <Textarea {...form.register("note")} />
              </div>
              <div className="rounded-md bg-secondary p-3 text-sm font-semibold">Tổng nhập: {formatCurrency(totalAmount)}</div>
              {message ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <Save className="h-4 w-4" />
                Lưu phiếu nhập
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
