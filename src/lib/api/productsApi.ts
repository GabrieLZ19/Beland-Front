import { apiGet } from "./api";

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id?: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

export async function getProducts(
  query: { page?: number; limit?: number } = {}
) {
  const params = new URLSearchParams();
  if (query.page) params.append("page", String(query.page));
  if (query.limit) params.append("limit", String(query.limit));
  const url = `/products?${params.toString()}`;
  return (await apiGet(url)) as ProductsResponse;
}

export async function getProductById(id: string) {
  return (await apiGet(`/products/${id}`)) as Product | null;
}
