export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

interface PaginationOptions {
  page?: number;
  limit?: number;
}

interface PaginationMeta extends PaginationOptions {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export const getPagination = ({
  page = DEFAULT_PAGE,
  limit = DEFAULT_LIMIT,
}: PaginationOptions = {}) => {
  const currentPage = Math.max(1, page);
  const currentLimit = Math.min(MAX_LIMIT, Math.max(1, limit));

  return {
    page: currentPage,
    limit: currentLimit,
    skip: (currentPage - 1) * currentLimit,
  };
};

export const getPaginationMeta = ({
  page,
  limit,
  totalItems,
}: {
  page: number;
  limit: number;
  totalItems: number;
}): PaginationMeta => {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
};
