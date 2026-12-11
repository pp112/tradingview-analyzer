from dataclasses import dataclass
import json
from pathlib import Path
import aiohttp

from backend.config import get_logger
from backend.utils.helpers import to_display_symbol


logger = get_logger(__name__, "[HTTP]")

SCANNER_URL = (
    "https://screener-facade.tradingview.com/"
    "screener-facade/api/v1/standalone-screener/scan?"
    "screener_key=crypto-cex&version=66"
)
SCANNER_PAYLOAD_FILE = Path("backend/market/payloads/scanner.json")
HEADERS = {
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0",
    "Origin": "https://www.tradingview.com",
    "Referer": "https://www.tradingview.com/"
}


@dataclass(frozen=True)
class TickerSnapshot:
    tickers: list[str]          # BTCUSDT.P
    logo_ids: dict[str, str]    # BTC/USDT


async def fetch_ticker_snapshot() -> TickerSnapshot:
    """
    Возвращает снимок TradingView: список тикеров и их logo_id.
    """
    payload = json.loads(SCANNER_PAYLOAD_FILE.read_text(encoding="utf-8"))

    async with aiohttp.ClientSession() as session:
        async with session.post(SCANNER_URL, headers=HEADERS, json=payload) as response:
            response.raise_for_status()
            raw = await response.json()

    snapshot = _parse_ticker_snapshot(raw)
    logger.info(f"Получено тикеров с данными: {len(snapshot.tickers)}")
    return snapshot


def _parse_ticker_snapshot(data: dict) -> TickerSnapshot:
    tickers = data["symbols"]
    raw_values = next(
        column 
        for column in data["data"] 
        if column["id"] == "TickerUniversal"
    )["rawValues"]

    logo_ids = {}
    for ticker_data in raw_values:
        display_symbol = to_display_symbol(ticker_data["name"])
        logo_id = (ticker_data.get("logo") or {}).get("logoid")
        logo_ids[display_symbol] = logo_id

    return TickerSnapshot(tickers=tickers, logo_ids=logo_ids)