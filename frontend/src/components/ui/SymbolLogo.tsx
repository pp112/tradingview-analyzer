import { useState } from "react";
import { useSymbolLogosStore } from "../../store/useSymbolLogosStore";

const SYMBOL_LOGO_SIZE = 18;

interface SymbolLogoProps {
  symbol: string;
}

function getSymbolLogoUrl(logoId: string): string {
  return `https://s3-symbol-logo.tradingview.com/${logoId}.svg`;
}

export function SymbolLogo({ symbol }: SymbolLogoProps) {
  const logoId = useSymbolLogosStore((s) => s.logoIds[symbol]);
  const [failed, setFailed] = useState(false);
  
  if (!logoId || failed) {
    return (
      <span
        className="sym-logo-fallback"
        style={{ width: SYMBOL_LOGO_SIZE, height: SYMBOL_LOGO_SIZE }}
        >
          {symbol.charAt(0)}
      </span>
    );
  }

  return (
    <img
      src={getSymbolLogoUrl(logoId)}
      alt={symbol}
      width={SYMBOL_LOGO_SIZE}
      height={SYMBOL_LOGO_SIZE}
      className="sym-logo"
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}