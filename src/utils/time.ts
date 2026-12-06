import { ResultStatus } from '../types/prep';

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationWords(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
  }
  if (mins > 0) {
    parts.push(`${mins} ${mins === 1 ? 'minute' : 'minutes'}`);
  }
  if (secs > 0 || parts.length === 0) {
    parts.push(`${secs} ${secs === 1 ? 'second' : 'seconds'}`);
  }
  return parts.join(' ');
}

export function compareAttemptToTarget(
  actualSeconds: number,
  targetSeconds: number | null
): {
  status: ResultStatus;
  diffSeconds: number | null;
  resultText: string;
} {
  if (targetSeconds === null || targetSeconds <= 0) {
    return {
      status: 'no-target',
      diffSeconds: null,
      resultText: 'No target set',
    };
  }

  const diff = actualSeconds - targetSeconds;
  if (diff === 0) {
    return {
      status: 'on-target',
      diffSeconds: 0,
      resultText: 'On target',
    };
  }

  if (diff < 0) {
    return {
      status: 'under',
      diffSeconds: diff,
      resultText: `${formatDurationWords(Math.abs(diff))} under target`,
    };
  }

  return {
    status: 'over',
    diffSeconds: diff,
    resultText: `${formatDurationWords(diff)} over target`,
  };
}

export function splitSecondsToMinSec(totalSeconds: number): {
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return {
    minutes: String(mins),
    seconds: String(secs).padStart(2, '0'),
  };
}

export function formatAttemptDate(timestampMs: number): string {
  const date = new Date(timestampMs);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
