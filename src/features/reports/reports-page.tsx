"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { NativeSelect } from "@/components/ui/native-select";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useApiData } from "@/hooks/use-api-data";
import type {
  ImportReportRow,
  InventoryReportRow,
  OrderReportRow,
  RevenueReportRow,
  TopSellingProductRow
} from "@/types/entities";

type ReportType = "inventory" | "imports" | "orders" | "revenue" | "top-products";
type ReportPayload =
  | InventoryReportRow[]
  | ImportReportRow[]
  | OrderReportRow[]
  | RevenueReportRow[]
  | TopSellingProductRow[];

const reportOptions: Array<{ value: ReportType; label: string }> = [
  { value: "inventory", label: "Báo cáo tồn kho" },
  { value: "imports", label: "Báo cáo nhập kho" },
  { value: "orders", label: "Báo cáo đơn hàng" },
  { value: "revenue", label: "Báo cáo doanh thu" },
  { value: "top-products", label: "Top sản phẩm bán chạy" }
];

export function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("inventory");
  const reportsState = useApiData<ReportPayload>(`/api/reports?type=${reportType}`);

  return (
    <>
      <PageHeader title="Báo cáo" description="Tổng hợp dữ liệu kho và bán hàng" />
      <div className="mb-4 max-w-xs">
        <NativeSelect value={reportType} onChange={(event) => setReportType(event.target.value as ReportType)}>
          {reportOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      {reportsState.error ? <p className="mb-3 text-sm text-destructive">{reportsState.error}</p> : null}
      {reportType === "inventory" ? <InventoryReport data={(reportsState.data ?? []) as InventoryReportRow[]} /> : null}
      {reportType === "imports" ? <ImportReport data={(reportsState.data ?? []) as ImportReportRow[]} /> : null}
      {reportType === "orders" ? <OrderReport data={(reportsState.data ?? []) as OrderReportRow[]} /> : null}
      {reportType === "revenue" ? <RevenueReport data={(reportsState.data ?? []) as RevenueReportRow[]} /> : null}
      {reportType === "top-products" ? <TopProductsReport data={(reportsState.data ?? []) as TopSellingProductRow[]} /> : null}
    </>
  );
}

function InventoryReport({ data }: { data: InventoryReportRow[] }) {
  const columns: ColumnDef<InventoryReportRow>[] = [
    { header: "SKU", accessorKey: "sku" },
    { header: "Sản phẩm", accessorKey: "name" },
    { header: "Danh mục", accessorFn: (row) => row.categoryName ?? "-" },
    { header: "Tồn", accessorKey: "stock" },
    { header: "Tối thiểu", accessorKey: "minStock" },
    { header: "Giá trị tồn", cell: ({ row }) => formatCurrency(row.original.stockValue) }
  ];
  return <DataTable columns={columns} data={data} />;
}

function ImportReport({ data }: { data: ImportReportRow[] }) {
  const columns: ColumnDef<ImportReportRow>[] = [
    { header: "Mã nhập", accessorKey: "code" },
    { header: "Nhà cung cấp", accessorKey: "supplierName" },
    { header: "Ngày nhập", cell: ({ row }) => formatDate(row.original.importDate) },
    { header: "Số dòng", accessorKey: "itemCount" },
    { header: "Tổng tiền", cell: ({ row }) => formatCurrency(row.original.totalAmount) }
  ];
  return <DataTable columns={columns} data={data} />;
}

function OrderReport({ data }: { data: OrderReportRow[] }) {
  const columns: ColumnDef<OrderReportRow>[] = [
    { header: "Mã đơn", accessorKey: "orderCode" },
    { header: "Nguồn", accessorKey: "orderSource" },
    { header: "Trạng thái", accessorKey: "status" },
    { header: "Ngày tạo", cell: ({ row }) => formatDate(row.original.createdAt) },
    { header: "Tổng tiền", cell: ({ row }) => formatCurrency(row.original.totalAmount) }
  ];
  return <DataTable columns={columns} data={data} />;
}

function RevenueReport({ data }: { data: RevenueReportRow[] }) {
  const columns: ColumnDef<RevenueReportRow>[] = [
    { header: "Tháng", accessorKey: "month" },
    { header: "Số đơn", accessorKey: "orders" },
    { header: "Doanh thu", cell: ({ row }) => formatCurrency(row.original.revenue) }
  ];
  return <DataTable columns={columns} data={data} />;
}

function TopProductsReport({ data }: { data: TopSellingProductRow[] }) {
  const columns: ColumnDef<TopSellingProductRow>[] = [
    { header: "SKU", accessorKey: "sku" },
    { header: "Sản phẩm", accessorKey: "name" },
    { header: "Đã bán", accessorKey: "quantitySold" },
    { header: "Doanh thu", cell: ({ row }) => formatCurrency(row.original.revenue) }
  ];
  return <DataTable columns={columns} data={data} />;
}
