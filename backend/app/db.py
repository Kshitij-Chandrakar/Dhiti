import certifi
from beanie import init_beanie
from pymongo import AsyncMongoClient

from app.config import settings
from app.models import Conversation, DocumentRecord, Memory, Message, User


async def init_db() -> None:
    uri = str(settings.mongodb_uri)

    # Use explicit CA bundle for Atlas/SSL environments (notably Windows + conda),
    # while preserving plain local MongoDB behavior.
    if uri.startswith("mongodb+srv://"):
        client = AsyncMongoClient(uri, tls=True, tlsCAFile=certifi.where())
    else:
        client = AsyncMongoClient(uri)

    await init_beanie(
        database=client.get_default_database(),
        document_models=[User, Conversation, Message, Memory, DocumentRecord],
    )
