from backend.exchange_portfolio.models import Portfolio
from backend.schemas.portfolio import OrderResponse, PortfolioResponse, PositionResponse
from backend.schemas.signal_links import CloseConditionResponse, CrossoverCloseConditionResponse, OrderSignalLinkResponse, PositionSignalLinkResponse, SignalSnapshotResponse, ValueCloseConditionResponse
from backend.signal_links.models import CloseCondition, SignalSnapshot


def make_position_link_response(link, snapshot, condition) -> PositionSignalLinkResponse:
    """
    Формирует API-ответ с данными привязки сигнала к позиции.
    """
    return PositionSignalLinkResponse(
        id=link.id,
        symbol=link.symbol,
        signal=_make_snapshot_response(snapshot),
        close_condition=_make_condition_response(condition),
        created_at=link.created_at,
    )
 
 
def make_order_link_response(link, snapshot, condition) -> OrderSignalLinkResponse:
    """
    Формирует API-ответ с данными привязки сигнала к ордеру.
    """
    return OrderSignalLinkResponse(
        id=link.id,
        symbol=link.symbol,
        exchange_order_id=link.exchange_order_id,
        signal=_make_snapshot_response(snapshot),
        close_condition=_make_condition_response(condition),
        created_at=link.created_at,
    )


def make_portfolio_response(portfolio: Portfolio | None) -> PortfolioResponse:
    """
    Преобразует снимок портфеля в Pydantic-схему для API-ответа.
    """
    if portfolio is None:
        return PortfolioResponse(positions=[], orders=[], balance=None, updated_at=None)
    return PortfolioResponse(
        positions=[
            PositionResponse.model_validate(p, from_attributes=True)
            for p in portfolio.positions
        ],
        orders=[
            OrderResponse.model_validate(o, from_attributes=True)
            for o in portfolio.orders
        ],
        balance=portfolio.balance,
        updated_at=int(portfolio.updated_at * 1000),
    )


def _make_snapshot_response(snapshot: SignalSnapshot) -> SignalSnapshotResponse:
    """
    Преобразует SQLModel-объект в Pydantic-схему для API-ответа.
    """
    return SignalSnapshotResponse(
        id=snapshot.id,
        indicator=snapshot.indicator,
        timeframe=snapshot.timeframe,
        value=snapshot.value,
        direction=snapshot.direction
    )


def _make_condition_response(
    condition: CloseCondition | None,
) -> CloseConditionResponse | None:
    """
    Преобразует SQLModel-объект в Pydantic-схему для API-ответа.
    """
    if condition is None:
        return None
    if condition.close_type == "crossover":
        return CrossoverCloseConditionResponse(id=condition.id)
    return ValueCloseConditionResponse(
        id=condition.id,
        operator=condition.operator,
        target_value=condition.target_value
    )