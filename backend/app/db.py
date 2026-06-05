import certifi
from beanie import init_beanie
from pymongo import AsyncMongoClient

from app.config import settings
from app.models import Conversation, DocumentRecord, Memory, Message, User


async def init_db() -> None:
    uri = str(settings.mongodb_uri)

    # Atlas needs TLS, while local MongoDB usually does not.
    if uri.startswith("mongodb+srv://"):
        client = AsyncMongoClient(uri, tls=True, tlsCAFile=certifi.where())
    else:
        client = AsyncMongoClient(uri)

    # Register every Beanie document used by the project.
    await init_beanie(
        database=client.get_default_database(),
        document_models=[User, Conversation, Message, Memory, DocumentRecord],
    )
