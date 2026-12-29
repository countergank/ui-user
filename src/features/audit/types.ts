import { z } from "zod";

export const auditLogEntrySchema = z.object({
  id: z.string(),
  action: z.string(),
  resource: z.string(),
  createdAt: z.string().datetime({ offset: true }),
  userId: z.string().nullish(),
  statusCode: z.number().nullish(),
  duration: z.number().nullish(),
  correlationId: z.string().nullish(),
  resourceId: z.string().nullish(),
  ipAddress: z.string().nullish(),
  userAgent: z.string().nullish(),
  httpMethod: z.string().nullish(),
  endpoint: z.string().nullish(),
  businessContext: z.unknown().nullish(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
});

export const paginatedAuditLogsSchema = z.object({
  data: z.array(auditLogEntrySchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export type AuditLogEntryDTO = z.infer<typeof auditLogEntrySchema>;

export type PaginatedAuditLogs = z.infer<typeof paginatedAuditLogsSchema>;
