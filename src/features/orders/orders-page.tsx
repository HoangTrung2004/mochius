"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Save, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { PageHeader } from "@/components/page-header";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useApiData } from "@/hooks/use-api-data";
import type { OrderDto, ProductDto } from "@/types/entities";
import { orderSchema, type OrderInput } from "@/validations/order";

function newOrderCode() {
  return `DH-${Date.now()}`;
}

const emptyItem = {
  productId: "",
  quantity: 1,
  unitPrice: 0
};

export function OrdersPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ordersState = useApiData<OrderDto[]>("/api/orders");
  const productsState = useApiData<ProductDto[]>("/api/products");
  const products = productsState.data ?? [];

  const form = useForm<OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      orderCode: newOrderCode(),
      orderSource: "OFFLINE",
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      shippingFee: 0,
      platformFee: 0,
      status: "NEW",
      items: [emptyItem]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchedItems = form.watch("items");
  const shippingFee = Number(form.watch("shippingFee") || 0);
  const platformFee = Number(form.watch("platformFee") || 0);
  const totalAmount = useMemo(
    () =>
      watchedItems.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0) +
      shippingFee -
      platformFee,
    [platformFee, shippingFee, watchedItems]
  );

  async function submitOrder(values: OrderInput) {
    setMessage(null);
    setError(null);
    try {
      await apiClient<OrderDto>("/api/orders", {
        method: "POST",
        body: JSON.stringify(values)
      });

      setMessage("Đã tạo đơn hàng và trừ tồn kho");
      form.reset({
        orderCode: newOrderCode(),
        orderSource: "OFFLINE",
        customerName: "",
        customerPhone: "",
        customerAddress: "",
        shippingFee: 0,
        platformFee: 0,
        status: "NEW",
        items: [emptyItem]
      });
      await Promise.all([ordersState.reload(), productsState.reload()]);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Không thể tạo đơn hàng");
    }
  }

  const columns: ColumnDef<OrderDto>[] = [
    {
      header: "Đơn hàng",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.orderCode}</p>
          <p className="text-xs text-muted-foreground">{formatDate(row.original.createdAt)}</p>
        </div>
      )
    },
    {
      header: "Nguồn",
      cell: ({ row }) => (
        <Badge variant={row.original.orderSource === "TIKTOK" ? "warning" : "success"}>{row.original.orderSource}</Badge>
      )
    },
    {
      header: "Khách hàng",
      cell: ({ row }) => (
        <div>
          <p>{row.original.customerName ?? "-"}</p>
          <p className="text-xs text-muted-foreground">{row.original.customerPhone ?? ""}</p>
        </div>
      )
    },
    {
      header: "Trạng thái",
      cell: ({ row }) => <Badge variant={row.original.status === "CANCELLED" ? "destructive" : "secondary"}>{row.original.status}</Badge>
    },
    {
      header: "Tổng tiền",
      cell: ({ row }) => formatCurrency(row.original.totalAmount)
    }
  ];

  return (
    <>
      <PageHeader title="Đơn hàng" description="Tạo đơn Offline và TikTok Shop" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_430px]">
        <section>
          {ordersState.error ? <p className="mb-3 text-sm text-destructive">{ordersState.error}</p> : null}
          <DataTable columns={columns} data={ordersState.data ?? []} />
        </section>
        <Card>
          <CardHeader>
            <CardTitle>Đơn mới</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(submitOrder)}>
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Mã đơn</Label>
                  <Input {...form.register("orderCode")} />
                </div>
                <div className="space-y-2">
                  <Label>Nguồn</Label>
                  <NativeSelect {...form.register("orderSource")}>
                    <option value="OFFLINE">Offline</option>
                    <option value="TIKTOK">TikTok Shop</option>
                  </NativeSelect>
                </div>
              </div>
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Tên khách</Label>
                  <Input {...form.register("customerName")} />
                </div>
                <div className="space-y-2">
                  <Label>Điện thoại</Label>
                  <Input {...form.register("customerPhone")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Địa chỉ</Label>
                <Textarea {...form.register("customerAddress")} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Sản phẩm bán</Label>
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
                          {product.sku} - {product.name} (tồn {product.stock})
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
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Phí vận chuyển</Label>
                  <Input type="number" min="0" {...form.register("shippingFee")} />
                </div>
                <div className="space-y-2">
                  <Label>Phí sàn</Label>
                  <Input type="number" min="0" {...form.register("platformFee")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Trạng thái</Label>
                <NativeSelect {...form.register("status")}>
                  <option value="NEW">NEW</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </NativeSelect>
              </div>
              <div className="rounded-md bg-secondary p-3 text-sm font-semibold">Tổng đơn: {formatCurrency(totalAmount)}</div>
              {message ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
              {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <Save className="h-4 w-4" />
                Lưu đơn hàng
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
