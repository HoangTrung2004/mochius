"use client";

import { AlertTriangle, Boxes, PackageOpen, Receipt, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { useApiData } from "@/hooks/use-api-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { DashboardDto } from "@/types/entities";

export function DashboardPage() {
  const { data, isLoading, error } = useApiData<DashboardDto>("/api/dashboard");

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>;
  }

  if (error || !data) {
    return <p className="text-sm text-destructive">{error ?? "Không thể tải dashboard"}</p>;
  }

  const stats = [
    { label: "Tổng sản phẩm", value: data.totalProducts, icon: PackageOpen },
    { label: "Tổng tồn kho", value: data.totalStock, icon: Boxes },
    { label: "Tổng đơn hàng", value: data.totalOrders, icon: Receipt },
    { label: "Doanh thu tháng", value: formatCurrency(data.monthlyRevenue), icon: Wallet }
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Tổng quan vận hành MoChiUS" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Hàng sắp hết
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.lowStockProducts.length ? (
              data.lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.sku}</p>
                  </div>
                  <Badge variant={product.stock <= 0 ? "destructive" : "warning"}>
                    {product.stock}/{product.minStock}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Không có sản phẩm dưới tồn tối thiểu</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Đơn mới hôm nay</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.todayOrders.length ? (
              data.todayOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{order.orderCode}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={order.orderSource === "TIKTOK" ? "warning" : "success"}>{order.orderSource}</Badge>
                    <p className="mt-1 text-sm font-medium">{formatCurrency(order.totalAmount)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Chưa có đơn mới hôm nay</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
