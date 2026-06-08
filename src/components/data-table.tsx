"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef
} from "@tanstack/react-table";
import { useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface DataTableProps<TData extends object> {
  columns: ColumnDef<TData>[];
  data: TData[];
  emptyText?: string;
}

export function DataTable<TData extends object>({
  columns,
  data,
  emptyText = "Không có dữ liệu"
}: DataTableProps<TData>) {
  const tableColumns = useMemo(
    () =>
      columns.map((column, index) => {
        const columnMeta = column as ColumnDef<TData> & {
          accessorKey?: string | number | symbol;
          id?: string;
        };

        if (columnMeta.id || columnMeta.accessorKey) {
          return column;
        }

        return {
          ...column,
          id: `column_${index}`
        };
      }),
    [columns]
  );

  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <div className="table-scroll">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                {emptyText}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
