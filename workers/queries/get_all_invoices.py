from sqlalchemy.orm import joinedload

from db import get_session
from models import Album, Artist, Customer, Invoice, InvoiceLine, Track


def get_all_invoices() -> list[Invoice]:
    with get_session() as session:
        return (
            session.query(Invoice)
            .options(
                joinedload(Invoice.customer),
                joinedload(Invoice.lines)
                .joinedload(InvoiceLine.track)
                .joinedload(Track.album)
                .joinedload(Album.artist),
            )
            .all()
        )
