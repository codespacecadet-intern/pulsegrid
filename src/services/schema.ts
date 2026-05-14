import { z } from 'zod';
import type { TelemetryPacket } from '@/types/telemetry';

const pointSchema = z.object({
  timestamp: z.number().int().positive(),
  cpuUsage: z.number().min(0).max(100),
  memoryUsage: z.number().min(0).max(100),
  networkThroughput: z.number().min(0),
  threatScore: z.number().min(0).max(100),
  activeSessions: z.number().min(0),
  regionLoadNorth: z.number().min(0).max(100),
  regionLoadSouth: z.number().min(0).max(100),
  regionLoadWest: z.number().min(0).max(100),
});

const eventSchema = z.object({
  id: z.string().min(1),
  timestamp: z.number().int().positive(),
  severity: z.enum(['critical', 'high', 'medium', 'low', 'info']),
  source: z.string().min(1).max(64),
  message: z.string().min(1).max(180),
  metric: z.string().min(1).max(64),
  value: z.number(),
});

const packetSchema = z.object({
  point: pointSchema,
  event: eventSchema,
});

export const parseTelemetryPacket = (payload: unknown): TelemetryPacket => packetSchema.parse(payload);
