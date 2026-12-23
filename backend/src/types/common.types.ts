export interface PaginationQuery {
  search?: string;
  page?: string;
  limit?: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PageOptions {
  page: number;
  limit: number;
}
