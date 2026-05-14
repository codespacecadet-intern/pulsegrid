import type { ActivityEvent, Severity, TelemetryPacket } from '@/types/telemetry';
import { clamp } from '@/utils/formatters';

interface StreamHandlers {
  onMessage: (payload: unknown) => void;
  onStatus: (status: 'connecting' | 'live' | 'reconnecting' | 'error') => void;
  onError: (error: Error) => void;
}

const severities: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];
const sources = ['Edge Node 04', 'Trade Router', 'Threat Sensor', 'Warehouse Hub', 'Inference API'];
const messages = [
  'Latency spike detected',
  'Packet burst normalized',
  'Session load crossed dynamic threshold',
  'Threat anomaly score increased',
  'Regional traffic rebalanced',
  'Memory pressure cooled down',
];

const randomBetween = (min: number, max: number): number => min + Math.random() * (max - min);

const createEvent = (timestamp: number, metric: string, value: number): ActivityEvent => {
  const severity = severities[Math.floor(Math.random() * severities.length)];

  return {
    id: `${timestamp}-${Math.round(value * 100)}`,
    timestamp,
    severity,
    source: sources[Math.floor(Math.random() * sources.length)],
    message: messages[Math.floor(Math.random() * messages.length)],
    metric,
    value: Number(value.toFixed(2)),
  };
};

export class StreamSimulator {
  private intervalId: number | null = null;
  private reconnectTimeout: number | null = null;
  private handlers: StreamHandlers;
  private tickMs: number;
  private reconnectAttempt = 0;
  private sequence = {
    cpuUsage: 42,
    memoryUsage: 58,
    networkThroughput: 7.2,
    threatScore: 24,
    activeSessions: 1280,
    regionLoadNorth: 51,
    regionLoadSouth: 48,
    regionLoadWest: 57,
  };

  constructor(handlers: StreamHandlers, tickMs = 900) {
    this.handlers = handlers;
    this.tickMs = tickMs;
  }

  start(): void {
    this.stop();
    this.handlers.onStatus('connecting');

    window.setTimeout(() => {
      this.handlers.onStatus('live');
      this.intervalId = window.setInterval(() => this.emitPacket(), this.tickMs);
    }, 650);
  }

  pause(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  resume(): void {
    if (this.intervalId === null) {
      this.handlers.onStatus('live');
      this.intervalId = window.setInterval(() => this.emitPacket(), this.tickMs);
    }
  }

  stop(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.reconnectTimeout !== null) {
      window.clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  private emitPacket(): void {
    if (Math.random() < 0.04) {
      this.simulateDrop();
      return;
    }

    this.sequence.cpuUsage = clamp(this.sequence.cpuUsage + randomBetween(-4.5, 5.2), 15, 95);
    this.sequence.memoryUsage = clamp(this.sequence.memoryUsage + randomBetween(-3.8, 3.4), 18, 96);
    this.sequence.networkThroughput = clamp(this.sequence.networkThroughput + randomBetween(-0.6, 0.85), 2.2, 15.4);
    this.sequence.threatScore = clamp(this.sequence.threatScore + randomBetween(-6, 7), 5, 97);
    this.sequence.activeSessions = clamp(this.sequence.activeSessions + randomBetween(-65, 84), 700, 2600);
    this.sequence.regionLoadNorth = clamp(this.sequence.regionLoadNorth + randomBetween(-3.5, 4.2), 25, 96);
    this.sequence.regionLoadSouth = clamp(this.sequence.regionLoadSouth + randomBetween(-4.2, 3.8), 20, 94);
    this.sequence.regionLoadWest = clamp(this.sequence.regionLoadWest + randomBetween(-4.8, 3.5), 28, 97);

    const timestamp = Date.now();
    const metric = ['cpuUsage', 'memoryUsage', 'networkThroughput', 'threatScore', 'activeSessions'][
      Math.floor(Math.random() * 5)
    ] as keyof typeof this.sequence;
    const value = this.sequence[metric];

    const packet: TelemetryPacket = {
      point: {
        timestamp,
        cpuUsage: Number(this.sequence.cpuUsage.toFixed(2)),
        memoryUsage: Number(this.sequence.memoryUsage.toFixed(2)),
        networkThroughput: Number(this.sequence.networkThroughput.toFixed(2)),
        threatScore: Number(this.sequence.threatScore.toFixed(2)),
        activeSessions: Math.round(this.sequence.activeSessions),
        regionLoadNorth: Number(this.sequence.regionLoadNorth.toFixed(2)),
        regionLoadSouth: Number(this.sequence.regionLoadSouth.toFixed(2)),
        regionLoadWest: Number(this.sequence.regionLoadWest.toFixed(2)),
      },
      event: createEvent(timestamp, metric, value),
    };

    this.handlers.onMessage(packet);
  }

  private simulateDrop(): void {
    this.pause();
    this.handlers.onStatus('reconnecting');
    this.handlers.onError(new Error('Stream interrupted. Attempting reconnect.'));
    const delay = Math.min(1200 * 2 ** this.reconnectAttempt, 8000);
    this.reconnectAttempt += 1;

    this.reconnectTimeout = window.setTimeout(() => {
      if (Math.random() < 0.16) {
        this.handlers.onStatus('error');
        this.handlers.onError(new Error('Reconnect attempt failed due to transient transport issues.'));
        this.simulateDrop();
        return;
      }

      this.reconnectAttempt = 0;
      this.handlers.onStatus('live');
      this.resume();
    }, delay);
  }
}
