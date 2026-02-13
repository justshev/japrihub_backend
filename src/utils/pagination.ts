import { PaginationParams, PaginationResult } from "../types";

export function parsePagination(
  query: any,
  defaultLimit = 10,
): PaginationParams {
  const page = Math.max(1, parseInt(query.page as string) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(query.limit as string) || defaultLimit),
  );
  return { page, limit };
}

export function buildPagination(
  page: number,
  limit: number,
  total: number,
): PaginationResult {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export function getSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
