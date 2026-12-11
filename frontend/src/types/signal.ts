import type { PortfolioResponse } from "./portfolio";
import type { PriceVolumeData } from "./priceVolume";

export type Timeframe = "15m" | "30m" | "1h" | "4h" | "1d";

export type IndicatorType = "rsi" | "macd" | "emaSma" | "volRatio";

export type Direction = "ВВЕРХ" | "ВНИЗ";

export type Sigtype = "all" | "strong" | "combined";

export type OscillatorSignal = {
  symbol: string;
  indicator: "rsi";
  value: number;
  direction: Direction;
  volRatio: number;
  correlation: number;
};

export type CrossoverSignal = {
  symbol: string;
  indicator: "macd" | "emaSma";
  strength: number;
  direction: Direction;
  volRatio: number;
  correlation: number;
};

export type Signal = OscillatorSignal | CrossoverSignal;

export type CombinedSignal = {
  symbol: string;
  direction: Direction;
  rsi: number | null;
  macd: number | null;
  emaSma: number | null;
  volRatio: number;
  correlation: number;
};

export type SortColumn =
  | "symbol"
  | "signalValue"
  | "indicator"
  | "direction"
  | "volRatio"
  | "correlation"
  | "rsi"
  | "macd"
  | "emaSma";

export type SortState = {
  column: SortColumn | null;
  direction: 0 | 1 | 2; // 0 = нет сортировки, 1 = убывание, 2 = возрастание
};

export type SSEMessage =
  | { type: "signals"; timeframe: Timeframe }
  | { type: "price_volume" }
  | { type: "portfolio" };

export type InitialDataResponse = {
  signals: Partial<Record<Timeframe, Signal[]>>;
  priceChanges: PriceVolumeData;
  portfolio: PortfolioResponse;
  symbolLogos: Record<string, string>;
};
