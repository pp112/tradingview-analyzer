from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from backend.api.mappers import make_order_link_response, make_position_link_response
from backend.signal_links.service import (
    SignalLinkService, 
    SignalLinkNotFoundError,
    SignalSnapshotNotFoundError, 
    PositionAlreadyLinkedError,
    OrderAlreadyLinkedError,
)
from backend.storage.database import get_session
from backend.schemas.signal_links import (
    LinkOrderSignalRequest,
    LinkPositionSignalRequest,
    OrderSignalLinkResponse,
    PositionSignalLinkResponse,
    SignalLinksResponse,
    UpdateSignalLinkRequest,
)
from backend.schemas.common import ActionResponse


router = APIRouter(prefix="/links", tags=["signal links"])


@router.get("", response_model=SignalLinksResponse)
def get_signal_links(session: Session = Depends(get_session)):
    """
    Возвращает все активные привязки позиций и ордеров.
    """
    service = SignalLinkService(session)

    position_links_data = service.list_position_links_with_signals()
    order_links_data = service.list_order_links_with_signals()

    return SignalLinksResponse(
        positions=[
            make_position_link_response(link, snapshot, condition)
            for link, snapshot, condition in position_links_data
        ],
        orders=[
            make_order_link_response(link, snapshot, condition)
            for link, snapshot, condition in order_links_data
        ],
    )


@router.post("/positions", response_model=PositionSignalLinkResponse)
def link_signal_to_position(
    req: LinkPositionSignalRequest, 
    session: Session = Depends(get_session),
):
    """
    Привязывает сигнал к позиции и сохраняет данные в БД.
    """
    service = SignalLinkService(session)
    try:
        link, snapshot, condition = service.create_position_link(req)
    except PositionAlreadyLinkedError as e:
        raise HTTPException(status_code=409, detail=str(e))

    return make_position_link_response(link, snapshot, condition)


@router.put("/positions/{link_id}", response_model=PositionSignalLinkResponse)
def update_position_signal_link(
    link_id: int, 
    req: UpdateSignalLinkRequest,
    session: Session = Depends(get_session),
):
    """
    Изменяет сигнал и условие автозакрытия существующей привязки позиции.
    """
    service = SignalLinkService(session)
    try:
        link, snapshot, condition = service.update_position_link(link_id, req)
    except (SignalLinkNotFoundError, SignalSnapshotNotFoundError) as e:
        raise HTTPException(status_code=404, detail=str(e))

    return make_position_link_response(link, snapshot, condition)


@router.delete("/positions/{link_id}", response_model=ActionResponse)
def unlink_signal_from_position(link_id: int, session: Session = Depends(get_session)):
    """
    Удаляет привязку сигнала от позиции по ID.
    """
    service = SignalLinkService(session)
    try:
        service.delete_position_link(link_id)
    except SignalLinkNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return ActionResponse(success=True)


@router.post("/orders", response_model=OrderSignalLinkResponse)
def link_signal_to_order(
    req: LinkOrderSignalRequest, 
    session: Session = Depends(get_session)
):
    """
    Привязывает сигнал к открытому ордеру и сохраняет данные в БД.
    """
    service = SignalLinkService(session)
    try:
        link, snapshot, condition = service.create_order_link(req)
    except OrderAlreadyLinkedError as e:
        raise HTTPException(status_code=409, detail=str(e))

    return make_order_link_response(link, snapshot, condition)


@router.put("/orders/{link_id}", response_model=OrderSignalLinkResponse)
def update_order_signal_link(
    link_id: int, 
    req: UpdateSignalLinkRequest,
    session: Session = Depends(get_session),
):
    """
    Изменяет сигнал и условие автозакрытия существующей привязки ордера.
    """
    service = SignalLinkService(session)
    try:
        link, snapshot, condition = service.update_order_link(link_id, req)
    except (SignalLinkNotFoundError, SignalSnapshotNotFoundError) as e:
        raise HTTPException(status_code=404, detail=str(e))

    return make_order_link_response(link, snapshot, condition)


@router.delete("/orders/{link_id}", response_model=ActionResponse)
def unlink_signal_from_order(link_id: int, session: Session = Depends(get_session)):
    """
    Удаляет привязку сигнала от ордера по ID.
    """
    service = SignalLinkService(session)
    try:
        service.delete_order_link(link_id)
    except SignalLinkNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return ActionResponse(success=True)