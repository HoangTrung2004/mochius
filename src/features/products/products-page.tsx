"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { ImagePlus, Pencil, Save, Search, Star, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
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
import { formatCurrency } from "@/lib/utils";
import { useApiData } from "@/hooks/use-api-data";
import { useAppStore } from "@/store/app-store";
import type { CategoryDto, ProductDto } from "@/types/entities";
import { productSchema, type ProductInput } from "@/validations/product";

const emptyProduct: ProductInput = {
  name: "",
  description: "",
  categoryId: "",
  costPrice: 0,
  sellingPrice: 0,
  stock: 0,
  minStock: 0,
  status: "ACTIVE"
};

export function ProductsPage() {
  const { user } = useAppStore();
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [imageProduct, setImageProduct] = useState<ProductDto | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [mainIndex, setMainIndex] = useState(0);

  const productsState = useApiData<ProductDto[]>("/api/products");
  const categoriesState = useApiData<CategoryDto[]>("/api/categories");

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyProduct
  });

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const products = productsState.data;
  const categories = categoriesState.data ?? [];

  const filteredProducts = useMemo(() => {
    const rows = products ?? [];
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return rows;
    return rows.filter((product) =>
      [product.sku, product.barcode ?? "", product.name, product.categoryName ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [products, search]);

  function editProduct(product: ProductDto) {
    setEditingProduct(product);
    setMessage(null);
    setError(null);
    form.reset({
      name: product.name,
      description: product.description ?? "",
      categoryId: product.categoryId ?? "",
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      stock: product.stock,
      minStock: product.minStock,
      status: product.status
    });
  }

  function resetForm() {
    setEditingProduct(null);
    setMessage(null);
    setError(null);
    form.reset(emptyProduct);
  }

  async function submitProduct(values: ProductInput) {
    setMessage(null);
    setError(null);
    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
      const method = editingProduct ? "PATCH" : "POST";

      const savedProduct = await apiClient<ProductDto>(url, {
        method,
        body: JSON.stringify(values)
      });

      setMessage(editingProduct ? "Da cap nhat san pham" : "Da tao san pham");
      setImageProduct(savedProduct);
      setEditingProduct(null);
      form.reset(emptyProduct);
      await productsState.reload();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Khong the luu san pham");
    }
  }

  async function deleteProduct(product: ProductDto) {
    if (user?.role !== "ADMIN") return;
    if (!window.confirm(`Xoa san pham ${product.name}?`)) return;

    setMessage(null);
    setError(null);
    try {
      await apiClient<boolean>(`/api/products/${product.id}`, { method: "DELETE" });
      await productsState.reload();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Khong the xoa san pham");
    }
  }

  function openImages(product: ProductDto) {
    setImageProduct(product);
    clearSelectedFiles();
  }

  function clearSelectedFiles() {
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setPreviewUrls([]);
    setFiles([]);
    setMainIndex(0);
  }

  function onFilesChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    clearSelectedFiles();
    setFiles(selectedFiles);
    setPreviewUrls(selectedFiles.map((file) => URL.createObjectURL(file)));
    setMainIndex(0);
  }

  async function uploadImages() {
    if (!imageProduct || !files.length) return;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("mainIndex", String(mainIndex));

    const updatedProduct = await apiClient<ProductDto>(`/api/products/${imageProduct.id}/images`, {
      method: "POST",
      body: formData
    });

    setImageProduct(updatedProduct);
    clearSelectedFiles();
    await productsState.reload();
  }

  async function setMainImage(imageId: string) {
    const updatedProduct = await apiClient<ProductDto>(`/api/product-images/${imageId}`, { method: "PATCH" });
    setImageProduct(updatedProduct);
    await productsState.reload();
  }

  async function deleteImage(imageId: string) {
    if (user?.role !== "ADMIN") return;
    const updatedProduct = await apiClient<ProductDto>(`/api/product-images/${imageId}`, { method: "DELETE" });
    setImageProduct(updatedProduct);
    await productsState.reload();
  }

  const columns: ColumnDef<ProductDto>[] = [
    {
      id: "image",
      header: "Anh",
      cell: ({ row }) => {
        const product = row.original;
        return product.mainImageUrl ? (
          <Image
            src={product.mainImageUrl}
            alt={product.name}
            width={48}
            height={48}
            className="h-12 w-12 rounded-md border object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-md border bg-secondary text-xs text-muted-foreground">
            No
          </div>
        );
      }
    },
    {
      id: "product",
      header: "San pham",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">{row.original.sku}</p>
          {row.original.barcode ? <p className="text-xs text-muted-foreground">{row.original.barcode}</p> : null}
        </div>
      )
    },
    {
      id: "category",
      header: "Danh muc",
      accessorFn: (row) => row.categoryName ?? "-"
    },
    {
      id: "price",
      header: "Gia",
      cell: ({ row }) => (
        <div className="text-sm">
          <p>{formatCurrency(row.original.sellingPrice)}</p>
          <p className="text-xs text-muted-foreground">Von {formatCurrency(row.original.costPrice)}</p>
        </div>
      )
    },
    {
      id: "stock",
      header: "Ton",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.stock <= 0
              ? "destructive"
              : row.original.stock <= row.original.minStock
                ? "warning"
                : "success"
          }
        >
          {row.original.stock}
        </Badge>
      )
    },
    {
      id: "status",
      header: "Trang thai",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "ACTIVE" ? "success" : "secondary"}>
          {row.original.status === "ACTIVE" ? "Dang ban" : "Ngung"}
        </Badge>
      )
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => openImages(row.original)}>
            <ImagePlus className="h-4 w-4" />
            Anh
          </Button>
          <Button variant="outline" size="icon" onClick={() => editProduct(row.original)} aria-label="Sua">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => void deleteProduct(row.original)}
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
      <PageHeader title="San pham" description="Quan ly gia, ton kho va hinh anh san pham" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Tim SKU, barcode, ten..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            {productsState.error ? <p className="text-sm text-destructive">{productsState.error}</p> : null}
          </div>
          {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <DataTable columns={columns} data={filteredProducts} />
        </section>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{editingProduct ? "Cap nhat san pham" : "Tao san pham"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={form.handleSubmit(submitProduct)}>
                <div className="space-y-2">
                  <Label>Ten san pham</Label>
                  <Input {...form.register("name")} />
                  {form.formState.errors.name ? (
                    <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label>Danh muc</Label>
                  <NativeSelect {...form.register("categoryId")}>
                    <option value="">Chua phan loai</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="form-grid">
                  <div className="space-y-2">
                    <Label>Gia von</Label>
                    <Input type="number" min="0" {...form.register("costPrice")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Gia ban</Label>
                    <Input type="number" min="0" {...form.register("sellingPrice")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Ton hien tai</Label>
                    <Input type="number" min="0" {...form.register("stock")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Ton toi thieu</Label>
                    <Input type="number" min="0" {...form.register("minStock")} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Trang thai</Label>
                  <NativeSelect {...form.register("status")}>
                    <option value="ACTIVE">Dang ban</option>
                    <option value="INACTIVE">Ngung</option>
                  </NativeSelect>
                </div>
                <div className="space-y-2">
                  <Label>Mo ta</Label>
                  <Textarea {...form.register("description")} />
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

          {imageProduct ? (
            <Card>
              <CardHeader>
                <CardTitle>Anh: {imageProduct.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {imageProduct.images.map((image) => (
                    <div key={image.id} className="space-y-2 rounded-md border p-2">
                      <Image
                        src={image.url}
                        alt={image.fileName}
                        width={96}
                        height={96}
                        className="h-24 w-full rounded-sm object-cover"
                      />
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant={image.isMain ? "accent" : "outline"}
                          size="icon"
                          onClick={() => void setMainImage(image.id)}
                          aria-label="Dat anh dai dien"
                        >
                          <Star className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => void deleteImage(image.id)}
                          disabled={user?.role !== "ADMIN"}
                          aria-label="Xoa anh"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label>Upload anh</Label>
                  <Input type="file" accept=".jpg,.jpeg,.png,.webp" multiple onChange={onFilesChange} />
                </div>
                {previewUrls.length ? (
                  <div className="grid grid-cols-3 gap-2">
                    {previewUrls.map((url, index) => (
                      <button
                        key={url}
                        type="button"
                        className={`h-24 rounded-md border bg-cover bg-center ${index === mainIndex ? "ring-2 ring-ring" : ""}`}
                        style={{ backgroundImage: `url(${url})` }}
                        onClick={() => setMainIndex(index)}
                        aria-label={`Chon anh ${index + 1}`}
                      />
                    ))}
                  </div>
                ) : null}
                <Button type="button" onClick={() => void uploadImages()} disabled={!files.length}>
                  <Upload className="h-4 w-4" />
                  Upload
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>
    </>
  );
}
