import { Check, ChevronDown, X } from "lucide-react";
import type { Agreement } from "../../domain/signal-agreement/types";

type AgreementCounterProps = {
  agreement: Agreement;
}

export function AgreementCounter({ agreement }: AgreementCounterProps) {
  const { confirmingCount, conflictingCount } = agreement;
  return (
    <button
      type="button"
      className="ag-counter"
      title="Сигналы по этой монете на других таймфреймах и индикаторах"
    >
      {confirmingCount > 0 && (
        <span className="ag-confirming">
          <Check size={11} strokeWidth={3} />
          {confirmingCount}
        </span>
      )}
      {conflictingCount > 0 && (
        <span className="ag-conflicting">
          <X size={11} strokeWidth={3} />
          {conflictingCount}
        </span>
      )}
      <ChevronDown className="ag-counter-arrow" size={14} aria-hidden="true" />
    </button>
  )
}