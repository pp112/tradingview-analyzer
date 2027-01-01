import { Badge } from "../../components/ui/Badge";
import { SymbolLink } from "../../components/ui/SymbolLink";
import { useFiltersStore } from "../../store/useFiltersStore";
import { volumeClass } from "../../utils/formatters";
import type { Signal } from "../../types/signal";
import { getSignalValue } from "../../utils/signal";
import type { Agreement } from "../../domain/signal-agreement/types";
import { AgreementCounter } from "./AgreementCounter";

type SignalRowProps = {
  signal: Signal;
  index: number;
  agreement: Agreement;
};

export function SignalRow({ signal, index, agreement }: SignalRowProps) {
  const indicator = useFiltersStore((s) => s.indicator);
  const isVolume = indicator === "volRatio";
  const volClass = volumeClass(signal.volRatio);
  const isBull = signal.direction === "ВВЕРХ";
  const valueClass = isBull ? "value-bull" : "value-bear";
  const badgeVariant = isBull ? "bull" : "bear";

  return (
    <tr style={{ animationDelay: `${index * 0.03}s` }}>
      <td className="th-fav">☆</td>
      <td className="sym-cell">
        <SymbolLink symbol={signal.symbol} />
        <AgreementCounter agreement={agreement} />
      </td>

      {isVolume ? (
        <>
          <td>
            <span className={`vol-cell ${volClass}`}>{signal.volRatio}</span>
          </td>
          <td>
            <Badge variant="volume">VOLUME</Badge>
          </td>
        </>
      ) : (
        <>
          <td>
            <span className={valueClass}>
              {getSignalValue(signal)}
            </span>
          </td>
          <td>
            <Badge variant={badgeVariant}>
              {signal.indicator.toUpperCase().replace("_", "-")}
            </Badge>
          </td>
          <td>
            <Badge variant={badgeVariant}>{signal.direction}</Badge>
          </td>
          <td>
            <span className={`vol-cell ${volClass}`}>{signal.volRatio}</span>
          </td>
        </>
      )}

      <td>{signal.correlation}</td>
      <td>
        <span className="chart-btn">График</span>
      </td>
    </tr>
  );
}
