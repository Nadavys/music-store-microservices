import json
import os

import pika
import structlog
from dotenv import load_dotenv

from logger import log
from router import route

load_dotenv()

RABBITMQ_URL = os.getenv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")
QUEUE = os.getenv("RABBITMQ_QUEUE", "workers")


def on_message(channel, method, properties, body):
    message = json.loads(body)
    action = message.get("action")
    correlation_id = properties.correlation_id
    http_correlation_id = (properties.headers or {}).get("x-correlation-id")

    structlog.contextvars.clear_contextvars()
    structlog.contextvars.bind_contextvars(correlation_id=http_correlation_id)

    log.info("message_received", action=action, correlation_id=correlation_id)

    try:
        result = route(action, message.get("payload", {}))

        if properties.reply_to:
            channel.basic_publish(
                exchange="",
                routing_key=properties.reply_to,
                properties=pika.BasicProperties(
                    correlation_id=correlation_id,
                ),
                body=json.dumps(result, default=str),
            )
            log.info("message_replied", action=action, correlation_id=correlation_id)

        channel.basic_ack(delivery_tag=method.delivery_tag)

    except Exception as e:
        log.error("message_failed", action=action, correlation_id=correlation_id, error=str(e))

        if properties.reply_to:
            channel.basic_publish(
                exchange="",
                routing_key=properties.reply_to,
                properties=pika.BasicProperties(correlation_id=correlation_id),
                body=json.dumps({"success": False, "error": str(e)}),
            )
        channel.basic_nack(delivery_tag=method.delivery_tag, requeue=False)


def start():
    connection = pika.BlockingConnection(pika.URLParameters(RABBITMQ_URL))
    channel = connection.channel()

    channel.queue_declare(queue=QUEUE, durable=True)
    channel.basic_qos(prefetch_count=1)
    channel.basic_consume(queue=QUEUE, on_message_callback=on_message)

    log.info("worker_started", queue=QUEUE)
    channel.start_consuming()
