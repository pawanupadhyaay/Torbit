// Optional pages of results for list endpoints (P3-03).
// Without ?limit the endpoint returns everything, exactly as before, so existing screens
// keep working. With ?limit=N (max 100) and ?page=P (from 1) it returns that page plus totals.

const MAX_LIMIT = 100;

/** Reads ?page and ?limit. Returns null when no paging was asked for. */
function readPaging(query = {}) {
  if (query.limit === undefined || query.limit === "") return null;
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), MAX_LIMIT);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  return { page, limit, skip: (page - 1) * limit, take: limit };
}

/** The pagination block sent back with a page of results. */
function pageInfo(paging, total) {
  return { page: paging.page, limit: paging.limit, total, totalPages: Math.max(Math.ceil(total / paging.limit), 1) };
}

module.exports = { readPaging, pageInfo, MAX_LIMIT };
