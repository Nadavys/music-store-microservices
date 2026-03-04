from datetime import datetime

from db import get_session
from models import Customer, Invoice, InvoiceLine, Track


def generate_invoice(customer_id: int, track_ids: list[int]) -> Invoice:
    with get_session() as session:
        customer = session.get(Customer, customer_id)
        if not customer:
            raise ValueError(f"Customer {customer_id} not found")

        tracks = session.query(Track).filter(Track.track_id.in_(track_ids)).all()
        if len(tracks) != len(track_ids):
            found_ids = {t.track_id for t in tracks}
            missing = set(track_ids) - found_ids
            raise ValueError(f"Tracks not found: {missing}")

        total = sum(t.unit_price for t in tracks)

        invoice = Invoice(
            customer_id=customer_id,
            invoice_date=datetime.now(),
            billing_address=customer.address,
            billing_city=customer.city,
            billing_state=customer.state,
            billing_country=customer.country,
            billing_postal_code=customer.postal_code,
            total=total,
        )
        session.add(invoice)
        session.flush()

        for track in tracks:
            session.add(InvoiceLine(
                invoice_id=invoice.invoice_id,
                track_id=track.track_id,
                unit_price=track.unit_price,
                quantity=1,
            ))

        session.commit()

        # Reload with lines so relationships are available after session closes
        session.refresh(invoice)
        for line in invoice.lines:
            _ = line.track
            if line.track:
                _ = line.track.album
                if line.track.album:
                    _ = line.track.album.artist

        return invoice


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Generate an invoice for a customer")
    parser.add_argument("customer_id", type=int, help="Customer ID")
    parser.add_argument("track_ids", type=int, nargs="+", help="One or more track IDs")
    args = parser.parse_args()

    invoice = generate_invoice(customer_id=args.customer_id, track_ids=args.track_ids)
    print(f"Invoice #{invoice.invoice_id} created — total: ${invoice.total}")
