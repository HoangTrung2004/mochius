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
import { orderSchema, type OrderFormInput, type OrderInput } from "@/validations/order";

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
  const products = productsState.data;

  const form = useForm<OrderFormInput, unknown, OrderInput>({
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

  const orderSource = form.watch("orderSource");
  const watchedItems = form.watch("items");
  const shippingFee = orderSource === "OFFLINE" ? 0 : Number(form.watch("shippingFee") || 0);
  const platformFee = orderSource === "OFFLINE" ? 0 : Number(form.watch("platformFee") || 0);

  const productById = useMemo(
    () => new Map((products ?? []).map((product) => [product.id, product])),
    [products]
  );

  const totalAmount = useMemo(
    () =>
      watchedItems.reduce((sum, item) => {
        const product = productById.get(item.productId);
        const unitPrice =
          orderSource === "OFFLINE"
            ? product?.sellingPrice ?? 0
            : Number(item.unitPrice || product?.sellingPrice || 0);
        return sum + Number(item.quantity || 0) * unitPrice;
      }, 0) +
      shippingFee -
      platformFee,
    [orderSource, platformFee, productById, shippingFee, watchedItems]
  );

  async function submitOrder(values: OrderInput) {
    setMessage(null);
    setError(null);
    try {
      await apiClient<OrderDto>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          shippingFee: values.orderSource === "OFFLINE" ? 0 : values.shippingFee,
          platformFee: values.orderSource === "OFFLINE" ? 0 : values.platformFee
        })
      });

      setMessage("Da tao don hang va tru ton kho");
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
      setError(submitError instanceof Error ? submitError.message : "Khong the tao don hang");
    }
  }

  const columns: ColumnDef<OrderDto>[] = [
    {
      id: "order",
      header: "Don hang",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.orderCode}</p>
          <p className="text-xs text-muted-foreground">{formatDate(row.original.createdAt)}</p>
        </div>
      )
    },
    {
      id: "source",
      header: "Nguon",
      cell: ({ row }) => (
        <Badge variant={row.original.orderSource === "TIKTOK" ? "warning" : "success"}>
          {row.original.orderSource}
        </Badge>
      )
    },
    {
      id: "customer",
      header: "Khach hang",
      cell: ({ row }) => (
        <div>
          <p>{row.original.customerName ?? "-"}</p>
          <p className="text-xs text-muted-foreground">{row.original.customerPhone ?? ""}</p>
        </div>
      )
    },
    {
      id: "status",
      header: "Trang thai",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "CANCELLED" ? "destructive" : "secondary"}>
          {row.original.status}
        </Badge>
      )
    },
    {
      id: "total",
      header: "Tong tien",
      cell: ({ row }) => formatCurrency(row.original.totalAmount)
    }
  ];

  return (
    <>
      <PageHeader title="Don hang" description="Tao don Offline va TikTok Shop" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_430px]">
        <section>
          {ordersState.error ? <p className="mb-3 text-sm text-destructive">{ordersState.error}</p> : null}
          <DataTable columns={columns} data={ordersState.data ?? []} />
        </section>
        <Card>
          <CardHeader>
            <CardTitle>Don moi</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(submitOrder)}>
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Ma don</Label>
                  <Input {...form.register("orderCode")} />
                </div>
                <div className="space-y-2">
                  <Label>Nguon</Label>
                  <NativeSelect {...form.register("orderSource")}>
                    <option value="OFFLINE">Offline</option>
                    <option value="TIKTOK">TikTok Shop</option>
                  </NativeSelect>
                </div>
              </div>
              <div className="form-grid">
                <div className="space-y-2">
                  <Label>Ten khach</Label>
                  <Input {...form.register("customerName")} />
                </div>
                <div className="space-y-2">
                  <Label>Dien thoai</Label>
                  <Input {...form.register("customerPhone")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Dia chi</Label>
                <Textarea {...form.register("customerAddress")} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>San pham ban</Label>
                  <Button type="button" variant="outline" size="sm" onClick={() => append(emptyItem)}>
                    <Plus className="h-4 w-4" />
                    Dong
                  </Button>
                </div>
                {fields.map((field, index) => {
                  const selectedProduct = productById.get(watchedItems[index]?.productId ?? "");
                  return (
                    <div key={field.id} className="grid gap-2 rounded-md border p-3">
                      <NativeSelect {...form.register(`items.${index}.productId`)}>
                        <option value="">Chon san pham</option>
                        {(products ?? []).map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.sku} - {product.name} (ton {product.stock})
                          </option>
                        ))}
                      </NativeSelect>
                      <div className={orderSource === "OFFLINE" ? "grid grid-cols-[1fr_auto] gap-2" : "grid grid-cols-[1fr_1fr_auto] gap-2"}>
                        <Input type="number" min="1" {...form.register(`items.${index}.quantity`)} />
                        {orderSource === "TIKTOK" ? (
                          <Input type="number" min="0" {...form.register(`items.${index}.unitPrice`)} />
                        ) : null}
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} aria-label="Xoa dong">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {orderSource === "OFFLINE" && selectedProduct ? (
                        <p className="text-xs text-muted-foreground">
                          Gia ban tu dong: {formatCurrency(selectedProduct.sellingPrice)}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              {orderSource === "TIKTOK" ? (
                <div className="form-grid">
                  <div className="space-y-2">
                    <Label>Phi van chuyen</Label>
                    <Input type="number" min="0" {...form.register("shippingFee")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Phi san</Label>
                    <Input type="number" min="0" {...form.register("platformFee")} />
                  </div>
                </div>
              ) : null}
              <div className="space-y-2">
                <Label>Trang thai</Label>
                <NativeSelect {...form.register("status")}>
                  <option value="NEW">NEW</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </NativeSelect>
              </div>
              <div className="rounded-md bg-secondary p-3 text-sm font-semibold">Tong don: {formatCurrency(totalAmount)}</div>
              {message ? <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
              {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <Save className="h-4 w-4" />
                Luu don hang
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
