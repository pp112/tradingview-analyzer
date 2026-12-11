import { useEffect, useState } from "react";
import { Topbar } from "./components/layout/Topbar";
import { SignalControls } from "./features/signal-controls/SignalControls";
import { SignalTable } from "./features/signal-table/SignalTable";
import { useSSE } from "./hooks/useSSE";
import { fetchInitialData } from "./api/signals";
import { useSignalsStore } from "./store/useSignalsStore";
import { MoversCard } from "./features/movers/MoversCard";
import { PositionsOrdersCard } from "./features/positions-orders/PositionsOrdersCard";
import { useSignalLinks } from "./hooks/useSignalLinks";
import { usePortfolioStore } from "./store/usePortfolioStore";
import { useSymbolLogosStore } from "./store/useSymbolLogosStore";

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const setAllSignals = useSignalsStore((s) => s.setAllSignals);
  const setPriceVolume = useSignalsStore((s) => s.setPriceVolume);
  const setPortfolio = usePortfolioStore((s) => s.setPortfolio);
  const setLogoIds = useSymbolLogosStore((s) => s.setLogoIds);
  const setConnectionStatus = useSignalsStore((s) => s.setConnectionStatus);

  useSSE();
  useSignalLinks();

  useEffect(() => {
    fetchInitialData()
      .then((data) => {
        setAllSignals(data.signals);
        setPriceVolume(data.priceChanges);
        setPortfolio(data.portfolio);
        setLogoIds(data.symbolLogos);
        setConnectionStatus("connected");
      })
      .catch((err) => {
        console.error("Не удалось загрузить начальные данные:", err);
        setConnectionStatus("error");
      });
  }, [setAllSignals, setPriceVolume, setPortfolio, setLogoIds, setConnectionStatus]);

  return (
    <main className="main">
      <Topbar activePage={activePage} onNavigate={setActivePage}/>

      <div className="content">
        <div className="panel-left">
          <SignalControls />
          <SignalTable />

          <div className="bottom-row">
            <MoversCard title="Топ рост" variant="gainers" />
            <MoversCard title="Топ падение" variant="losers" />
            <MoversCard title="Всплески объема" variant="volume" />
          </div>
        </div>

        <div className="panel-right">
          <PositionsOrdersCard />
        </div>
      </div>
    </main>
  );
}
