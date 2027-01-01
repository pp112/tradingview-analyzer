import type { Direction, Signal, Timeframe } from "../../types/signal";

export type SignalIndicator = Signal["indicator"];

export type SignalEntry = {
  timeframe: Timeframe;
  indicator: SignalIndicator;
  direction: Direction;
  value: number;
};

export type SignalIndex = Map<string, SignalEntry[]>;

export type Relation = "confirming" | "conflicting";

export type ComparedSignal = SignalEntry & { relation: Relation };

export type AgreementVerdict = "confirmed" | "conflicted" | null;

export type Agreement = {
  currentSignal: SignalEntry;
  comparedSignals: ComparedSignal[];
  confirmingCount: number;
  conflictingCount: number;
  verdict: AgreementVerdict;
};
