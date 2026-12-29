import { describe, expect, it } from "vitest";

import type { ListParams } from "@/components/data-list/params";

import { usersCsvFileName, usersExportQueryFromListParams } from "./users-export";

function listParams(filters: ListParams["filters"]): ListParams {
  return { sortBy: "createdAt", sortOrder: "desc", page: 1, limit: 20, filters };
}

describe("usersCsvFileName", () => {
  it("stamps the UTC date of the argument (123 S2)", () => {
    expect(usersCsvFileName(new Date("2026-11-18T23:30:00.000Z"))).toBe("users-2026-11-18.csv");
  });

  it("zero-pads single-digit months and days (123 S2)", () => {
    expect(usersCsvFileName(new Date("2026-02-05T09:15:00.000Z"))).toBe("users-2026-02-05.csv");
  });
});

describe("usersExportQueryFromListParams", () => {
  it("maps the three filters the export endpoint supports (123 S1)", () => {
    const params = listParams({ search: "ada", role: "admin", isActive: "true" });

    expect(usersExportQueryFromListParams(params)).toEqual({
      search: "ada",
      role: "admin",
      isActive: true,
    });
  });

  it("keeps absent filters out of the query (123 S1)", () => {
    expect(usersExportQueryFromListParams(listParams({}))).toEqual({});
  });

  it('turns isActive "false" into boolean false (123 S1)', () => {
    expect(usersExportQueryFromListParams(listParams({ isActive: "false" }))).toEqual({
      isActive: false,
    });
  });
});
