from openai import OpenAI
from app.config import settings
from typing import List
import logging

logger = logging.getLogger(__name__)

# OpenAI text-embedding-3-small produces 1536-dimensional vectors
EMBEDDING_MODEL = "text-embedding-3-small"

def _get_client() -> OpenAI:
    if not settings.OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY is not set in .env")
    return OpenAI(api_key=settings.OPENAI_API_KEY)

def get_embeddings(texts: List[str]) -> List[List[float]]:
    """Batch generate embeddings using OpenAI text-embedding-3-small."""
    client = _get_client()
    # OpenAI recommends batching — max 2048 inputs per request
    all_embeddings = []
    batch_size = 100
    for i in range(0, len(texts), batch_size):
        batch = texts[i:i + batch_size]
        response = client.embeddings.create(
            model=EMBEDDING_MODEL,
            input=batch
        )
        # Sort by index to ensure ordering is preserved
        sorted_data = sorted(response.data, key=lambda x: x.index)
        all_embeddings.extend([item.embedding for item in sorted_data])
    logger.info(f"Generated {len(all_embeddings)} embeddings via OpenAI.")
    return all_embeddings

def get_single_embedding(text: str) -> List[float]:
    """Generate embedding for a single query using OpenAI."""
    client = _get_client()
    response = client.embeddings.create(
        model=EMBEDDING_MODEL,
        input=[text]
    )
    return response.data[0].embedding
