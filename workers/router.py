from logger import log
from mutations.generate_invoice import generate_invoice
from queries.get_all_customers import get_all_customers
from queries.get_all_invoices import get_all_invoices
from queries.get_invoices_by_customer import get_invoices_by_customer
from queries.get_tracks_with_album import get_tracks_with_album


def route(action: str, payload: dict) -> dict:
    log.info("routing", action=action)
    if action == "get_tracks":
        tracks = get_tracks_with_album(payload.get("search"))
        return {
            "success": True,
            "data": [
                {
                    "track_id": t.track_id,
                    "name": t.name,
                    "composer": t.composer,
                    "album": t.album.title if t.album else None,
                    "artist": t.album.artist.name if t.album and t.album.artist else None,
                    "genre": t.genre.name if t.genre else None,
                    "media_type": t.media_type.name if t.media_type else None,
                }
                for t in tracks
            ],
        }

    if action == "get_all_customers":
        customers = get_all_customers()
        return {
            "success": True,
            "data": [
                {
                    "customer_id": c.customer_id,
                    "first_name": c.first_name,
                    "last_name": c.last_name,
                    "email": c.email,
                    "company": c.company,
                    "address": c.address,
                    "city": c.city,
                    "state": c.state,
                    "country": c.country,
                    "postal_code": c.postal_code,
                    "phone": c.phone,
                }
                for c in customers
            ],
        }

    if action == "get_invoices_by_customer":
        invoices = get_invoices_by_customer(payload["customer_id"])
        return {"success": True, "data": [i.to_dict() for i in invoices]}

    if action == "get_all_invoices":
        invoices = get_all_invoices()
        return {"success": True, "data": [i.to_dict() for i in invoices]}

    if action == "generate_invoice":
        invoice = generate_invoice(
            customer_id=payload["customer_id"],
            track_ids=payload["track_ids"],
        )
        return {"success": True, "data": invoice.to_dict()}

    return {"success": False, "error": f"Unknown action: {action}"}
