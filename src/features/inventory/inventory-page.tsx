"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Filter } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { PageHeader } from "@/components/page-header";
import { buildQuery, formatDate } from "@/lib/utils";
import { useApiData } from "@/hooks/use-api-data";
import type { InventoryLogDto, ProductDto } from "@/types/entities";

export function InventoryPage() {
  const [productId, setProductId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({ productId: "", from: "", to: "" });
  const productsState = useApiData<ProductDto[]>("/api/products");
  const query = useMemo(
    () =>
      buildQuery({
        productId: appliedFilters.productId,
        from: appliedFilters.from,
        to: appliedFilters.to
      }),
    [appliedFilters]
  );
  const logsState = useApiData<InventoryLogDto[]>(`/api/inventory-logs${query}`);

  const columns: ColumnDef<InventoryLogDto>[] = [
    {
      header: "Thời gian",
      cell: ({ row }) => formatDate(row.original.createdAt)
    },
    {
      header: "Sản phẩm",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.productName}</p>
          <p className="text-xs text-muted-foreground">{row.original.sku}</p>
        </div>
      )
    },
    {
      header: "Loại",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.type === "IMPORT"
              ? "success"
              : row.original.type === "EXPORT"
                ? "warning"
                : "secondary"
          }
        >
          {row.original.type}
        </Badge>
      )
    },
    { header: "Số lượng", accessorKey: "quantity" },
    {
      header: "Trước/Sau",
      cell: ({ row }) => `${row.original.beforeStock} -> ${row.original.afterStock}`
    },
    {
      header: "Ghi chú",
      cell: ({ row }) => row.original.note ?? "-"
    }
  ];

  return (
    <>
      <PageHeader title="Tồn kho" description="Lịch sử nhập xuất và điều chỉnh tồn" />
      <div className="mb-4 grid gap-3 rounded-md border bg-card p-4 md:grid-cols-[1fr_160px_160px_auto]">
        <NativeSelect value={productId} onChange={(event) => setProductId(event.target.value)}>
          <option value="">Tất cả sản phẩm</option>
          {(productsState.data ?? []).map((product) => (
            <option key={product.id} value={product.id}>
              {product.sku} - {product.name}
            </option>
          ))}
        </NativeSelect>
        <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        <Button type="button" onClick={() => setAppliedFilters({ productId, from, to })}>
          <Filter className="h-4 w-4" />
          Lọc
        </Button>
      </div>
      {logsState.error ? <p className="mb-3 text-sm text-destructive">{logsState.error}</p> : null}
      <DataTable columns={columns} data={logsState.data ?? []} />
    </>
  );
}
