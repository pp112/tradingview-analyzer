import { useFilteredSignals } from "../../hooks/useFilteredSignals";
import { SignalRow } from "./SignalRow";
import { SignalTableHeader } from "./SignalTableHeader";
import { useSignalsStore } from "../../store/useSignalsStore";
import { useFiltersStore } from "../../store/useFiltersStore";
import { useMemo } from "react";
import { buildSignalIndex, getAgreement } from "../../domain/signal-agreement/signalAgreement";

export function SignalTable() {
  const connectionStatus = useSignalsStore((s) => s.connectionStatus);
  const timeframe = useFiltersStore((s) => s.timeframe);
  const signals = useSignalsStore((s) => s.signals);
  const signalIndex = useMemo(() => buildSignalIndex(signals), [signals]);
  const rows = useFilteredSignals();

  return (
    <div className="table-wrap">
      <table className="signal-table">
        <thead>
          <SignalTableHeader />
        </thead>
        <tbody>
          {connectionStatus === "connecting" ? (
            <tr>
              <td colSpan={8} className="loading-cell">
                <div className="loader" />
                <span>Загрузка сигналов...</span>
              </td>
            </tr>
          ) : connectionStatus === "error" ? (
            <tr>
              <td colSpan={8} className="loading-cell">
                Не удалось подключиться к серверу. Проверьте, запущен ли бэкенд.
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={8} className="loading-cell">
                Нет данных для выбранных фильтров
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <SignalRow
                key={`${row.symbol}-${row.indicator}-${i}`}
                signal={row}
                index={i}
                agreement={getAgreement(signalIndex, row, timeframe)}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
