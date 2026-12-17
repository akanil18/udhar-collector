import type { Clock } from "@/domain/auth/ports";

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
