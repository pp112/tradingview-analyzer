from fastapi import APIRouter, Depends

from backend.api.dependencies import get_portfolio_service, get_symbol_logos
from backend.api.mappers import make_portfolio_response
from backend.exchange_portfolio.service import PortfolioService
from backend.schemas.initial_data import InitialDataResponse
from backend.storage.paths import PRICE_VOLUME_FILE, SIGNALS_DIR
from backend.storage.writer import read_json


router = APIRouter(tags=["initial_data"])


@router.get("/initial_data", response_model=InitialDataResponse)
def get_initial_data(
    portfolio_service: PortfolioService = Depends(get_portfolio_service),
    symbol_logos: dict[str, str] = Depends(get_symbol_logos),
):
    """
    Возвращает все актуальные данные для клиента при первом подключении:
    - сигналы по таймфреймам
    - изменения цен и объёмов
    """
    signals = {
        file_path.stem.removeprefix("signals_"): read_json(file_path)
        for file_path in SIGNALS_DIR.glob("signals_*.json")
    }
    price_changes = read_json(PRICE_VOLUME_FILE, default=[])

    return InitialDataResponse(
        signals=signals,
        price_changes=price_changes,
        portfolio=make_portfolio_response(portfolio_service.latest),
        symbol_logos=symbol_logos,
    )