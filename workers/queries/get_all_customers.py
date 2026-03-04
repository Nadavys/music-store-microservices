from db import get_session
from models import Customer


def get_all_customers() -> list[Customer]:
    with get_session() as session:
        return session.query(Customer).all()
