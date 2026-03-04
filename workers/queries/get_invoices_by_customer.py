from sqlalchemy.orm import joinedload

from db import get_session
from models import Customer, Invoice, InvoiceLine, Track, Album


def get_invoices_by_customer(customer_id: int) -> list[Invoice]:
    with get_session() as session:
        return (
            session.query(Invoice)
            .filter(Invoice.customer_id == customer_id)
            .options(
                joinedload(Invoice.customer),
                joinedload(Invoice.lines)
                .joinedload(InvoiceLine.track)
                .joinedload(Track.album)
                .joinedload(Album.artist),
            )
            .all()
        )


if __name__ == "__main__":
    import json
    for invoice in get_invoices_by_customer(1):
        print(json.dumps(invoice.to_dict(), indent=2))
