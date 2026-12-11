import json
from pathlib import Path

import pandas as pd
from rich.progress import (
    Progress, 
    SpinnerColumn, 
    TextColumn, 
    BarColumn, 
    TimeRemainingColumn,
)
from backend.config.logging import console

from backend.models import Timeframe
from backend.storage.paths import historical_data_file


def load_data(timeframe: Timeframe) -> pd.DataFrame:
    """
    Загружает исторические данные из parquet файла в DataFrame для указанного таймфрейма.
    """
    return pd.read_parquet(historical_data_file(timeframe.label, "parquet"))


def filter_by_symbol(symbol: str, df: pd.DataFrame) -> pd.DataFrame:
    """
    Фильтрует DataFrame по символу.
    """
    return df[df["symbol"] == symbol]


def to_display_symbol(symbol: str) -> str:
    """
    (BYBIT:BTCUSDT.P; BTCUSDT.P) → BTC/USDT
    """
    if "/" in symbol and ":" not in symbol:
        return symbol
    market_symbol = symbol.split(":", 1)[1] if ":" in symbol else symbol
    clean_pair = market_symbol.removesuffix(".P")
    if clean_pair.endswith("USDT"):
        base = clean_pair.removesuffix("USDT")
        return f"{base}/USDT"
    return clean_pair


def to_exchange_symbol(symbol: str) -> str:
    """BTC/USDT → BTCUSDT"""
    return symbol.replace("/", "")


def create_progress() -> Progress:
    """
    Возвращает настроенный progress-bar для CLI загрузок.
    """
    return Progress(
        SpinnerColumn(),
        TextColumn("[cyan]{task.description}"),
        BarColumn(complete_style="green", finished_style="bright_green"),
        TextColumn("[bright_green]{task.completed}[/bright_green]/[yellow]{task.total}[/yellow]"),
        TextColumn("[bright_green]{task.percentage:>3.0f}%[/bright_green]"),
        TimeRemainingColumn(),
        console=console
    )
