from db import get_engine
from tracing import setup_tracing

setup_tracing(engine=get_engine())

from consumer import start  # noqa: E402

if __name__ == "__main__":
    start()
