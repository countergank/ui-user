import type { ListParams } from "@/components/data-list/params";

import { downloadBlobFile } from "@/lib/download";

import { type UsersExportQuery, fetchUsersCsv } from "./api";

/**
 * @param date - the timestamp whose UTC date is stamped into the file name.
 * @returns The download file name in the `users-YYYY-MM-DD.csv` shape.
 */
export function usersCsvFileName(date: Date): string {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `users-${String(date.getUTCFullYear())}-${month}-${day}.csv`;
}

/**
 * @param params - the list params taken from the URL.
 * @returns The export query carrying the same filters `usersQueryFromListParams` sends to the
 * list endpoint; pagination and sort stay behind because the export endpoint ignores them.
 */
export function usersExportQueryFromListParams(params: ListParams): UsersExportQuery {
  return {
    search: params.filters.search,
    role: params.filters.role,
    isActive:
      params.filters.isActive === undefined ? undefined : params.filters.isActive === "true",
  };
}

/**
 * @param params - the list params; the active filters travel with the export.
 * @returns Nothing; the CSV blob is fetched and handed to the browser as a date-stamped
 * download, so a failure reaches the caller as a rejected promise.
 */
export async function exportUsersCsv(params: ListParams): Promise<void> {
  const fileName = usersCsvFileName(new Date());
  const csv = await fetchUsersCsv(usersExportQueryFromListParams(params));

  downloadBlobFile(fileName, csv);
}
