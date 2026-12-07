from fastapi import APIRouter, Depends, HTTPException

from backend.api.dependencies import get_exchange_client, get_portfolio_service
from backend.api.mappers import make_portfolio_response
from backend.config import get_logger
from backend.exchange_portfolio.service import PortfolioService
from backend.exchanges.base import ExchangeClient
from backend.schemas.common import ActionResponse
from backend.schemas.portfolio import PortfolioResponse


logger = get_logger(__name__, "[API]")

router = APIRouter(tags=["portfolio"])


@router.get("/portfolio", response_model=PortfolioResponse)
async def get_portfolio(service: PortfolioService = Depends(get_portfolio_service)):
    """
    Возвращает последний снимок аккаунта: позиции, ордера, баланс и время снимка.
    """
    logger.info("Запрос открытых позиций и ордеров")
    return make_portfolio_response(service.latest)


@router.post("/orders/{exchange_order_id}/cancel", response_model=ActionResponse)
async def cancel_order(
    exchange_order_id: str, 
    client: ExchangeClient = Depends(get_exchange_client),
):
    """
    Отменяет открытый ордер по его ID.
    """
    orders = await client.get_orders()
    order = next((o for o in orders if o.exchange_order_id == exchange_order_id), None)
    if order is None:
        raise HTTPException(status_code=404, detail="Ордер не найден")

    success = await client.cancel_order(order)
    if not success:
        raise HTTPException(status_code=502, detail="Не удалось отменить ордер")

    return ActionResponse(success=True)


@router.post("/positions/close", response_model=ActionResponse)
async def close_position(
    symbol: str, 
    client: ExchangeClient = Depends(get_exchange_client),
):
    """
    Закрывает открытую позицию по символу.
    """
    positions = await client.get_positions()
    position = next((p for p in positions if p.symbol == symbol), None)
    if position is None:
        raise HTTPException(status_code=404, detail="Позиция не найдена")

    success = await client.close_position(position)
    if not success:
        raise HTTPException(status_code=502, detail="Не удалось закрыть позицию")

    return ActionResponse(success=True)
