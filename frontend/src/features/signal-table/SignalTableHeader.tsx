import { useFiltersStore } from "../../store/useFiltersStore";
import type { IndicatorType, SortColumn } from "../../types/signal";

type ColumnDef = {
  key: SortColumn;
  label: string;
};

export function SignalTableHeader() {
  const indicator = useFiltersStore((s) => s.indicator);
  const sort = useFiltersStore((s) => s.sort);
  const toggleSort = useFiltersStore((s) => s.toggleSort);

  const columns = getColumns(indicator);

  return (
    <tr>
      <th className="th-fav">★</th>
      {columns.map((col) => (
        <th
          key={col.key}
          className={
            sort.column === col.key
              ? sort.direction === 1
                ? "sorted-desc"
                : sort.direction === 2
                  ? "sorted-asc"
                  : ""
              : ""
          }
          onClick={() => toggleSort(col.key)}
        >
          {col.label}
          <span className="sort-icon" />
        </th>
      ))}
      <th>Подробно</th>
    </tr>
  );
}

function getColumns(indicator: IndicatorType | null): ColumnDef[] {
  if (indicator === "volRatio") {
    return [
      { key: "symbol", label: "Монета" },
      { key: "volRatio", label: "Значение" },
      { key: "indicator", label: "Индикатор" },
      { key: "correlation", label: "Корреляция" },
    ];
  }

  const valueLabel =
    indicator === "rsi"
      ? "Значение"
      : indicator === null
        ? "Значение / Сила" // режим "strong"
        : "Сила";

  return [
    { key: "symbol", label: "Монета" },
    { key: "signalValue", label: valueLabel },
    { key: "indicator", label: "Индикатор" },
    { key: "direction", label: "Направление" },
    { key: "volRatio", label: "Объем" },
    { key: "correlation", label: "Корреляция" },
  ];
}
