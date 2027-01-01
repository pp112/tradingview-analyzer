import type { Signal, Timeframe } from "../../types/signal";
import { getSignalValue } from "../../utils/signal";
import type { Agreement, ComparedSignal, SignalEntry, SignalIndex } from "./types";

const TIMEFRAME_ORDER: Timeframe[] = ["1d", "4h", "1h", "30m", "15m"];

export function buildSignalIndex(
  signals: Partial<Record<Timeframe, Signal[]>>,
): SignalIndex {
  const index: SignalIndex = new Map();
  
  for (const timeframe of TIMEFRAME_ORDER) {
    for (const signal of signals[timeframe] ?? []) {
      const entry = toEntry(signal, timeframe);
      const list = index.get(signal.symbol);
      if (list) {
        list.push(entry);
      } else {
        index.set(signal.symbol, [entry]);
      }
    }
  }

  return index;
}

export function getAgreement(
  index: SignalIndex,
  signal: Signal,
  timeframe: Timeframe,
): Agreement {
  const currentSignal = toEntry(signal, timeframe);
  const comparedSignals: ComparedSignal[] = [];
  let confirmingCount = 0;
  let conflictingCount = 0;

  for (const entry of index.get(signal.symbol) ?? []) {
    if (
      entry.timeframe === currentSignal.timeframe &&
      entry.indicator === currentSignal.indicator
    ) {
      continue;
    }

    if (entry.direction === currentSignal.direction) {
      confirmingCount++;
      comparedSignals.push({ ...entry, relation: "confirming" });
    } else {
      conflictingCount++;
      comparedSignals.push({ ...entry, relation: "conflicting" });
    }
  }

  const verdict =
    conflictingCount > 0
      ? "conflicted"
      : confirmingCount > 0
        ? "confirmed"
        : null;

  return {
    currentSignal,
    comparedSignals,
    confirmingCount,
    conflictingCount,
    verdict,
  };
}

export function isCondirmed(
  index: SignalIndex,
  signal: Signal, 
  timeframe: Timeframe,
): boolean {
  return getAgreement(index, signal, timeframe).verdict === "confirmed";
}

function toEntry(signal: Signal, timeframe: Timeframe): SignalEntry {
  return {
    timeframe,
    indicator: signal.indicator,
    direction: signal.direction,
    value: getSignalValue(signal),
  };
}