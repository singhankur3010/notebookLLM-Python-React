import logging
from app.config import settings
from typing import List

logger = logging.getLogger(__name__)

_index = None

def _get_index():
    """Lazy-initialize Pinecone client and index."""
    global _index
    if _index is not None:
        return _index

    if not settings.PINECONE_API_KEY:
        raise ValueError("PINECONE_API_KEY is not set in .env")

    from pinecone import Pinecone, ServerlessSpec
    pc = Pinecone(api_key=settings.PINECONE_API_KEY)
    index_name = settings.PINECONE_INDEX_NAME

    existing_indexes = pc.list_indexes().names()

    if index_name not in existing_indexes:
        # OpenAI text-embedding-3-small produces 1536-dimensional vectors
        pc.create_index(
            name=index_name,
            dimension=1536,
            metric="cosine",
            spec=ServerlessSpec(cloud="aws", region="us-east-1")
        )
        logger.info(f"Created Pinecone index '{index_name}' with dimension=1536.")
    else:
        # Validate the existing index dimension matches
        index_info = pc.describe_index(index_name)
        existing_dim = index_info.dimension
        if existing_dim != 1536:
            logger.warning(
                f"Pinecone index '{index_name}' has dimension={existing_dim}, but OpenAI embeddings "
                f"require 1536. Please delete the index from Pinecone dashboard and restart the server."
            )

    _index = pc.Index(index_name)
    logger.info(f"Pinecone database connection established to index: {index_name}")
    return _index


def delete_document_vectors(doc_id: str):
    """
    Deletes all vectors associated with a specific document ID.
    We prefix each vector ID with '{doc_id}_chunk_', so we delete by listing
    all IDs for that prefix.
    """
    index = _get_index()
    try:
        # Pinecone supports delete by prefix in the free tier via list + delete
        ids_to_delete = []
        for ids_page in index.list(prefix=f"{doc_id}_chunk_"):
            ids_to_delete.extend(ids_page)

        if ids_to_delete:
            # Delete in batches of 1000
            batch_size = 1000
            for i in range(0, len(ids_to_delete), batch_size):
                batch = ids_to_delete[i:i + batch_size]
                index.delete(ids=batch)
            logger.info(f"Deleted {len(ids_to_delete)} vectors for document {doc_id}.")
        else:
            logger.info(f"No vectors found for document {doc_id}.")
    except Exception as e:
        logger.error(f"Error deleting vectors for {doc_id}: {str(e)}")


def upsert_vectors(chunks_data: List[dict], embeddings: List[List[float]], doc_id: str, filename: str):
    """Upserts chunked text and their embeddings into Pinecone with metadata."""
    index = _get_index()
    vectors = []
    for i, (chunk, embedding) in enumerate(zip(chunks_data, embeddings)):
        vectors.append({
            "id": f"{doc_id}_chunk_{i}",
            "values": embedding,
            "metadata": {
                "text": chunk["text"],
                "page_number": chunk.get("page_number", 1),
                "document_id": doc_id,
                "filename": filename
            }
        })

    # Batch upsert in chunks of 100 to avoid request size limits
    batch_size = 100
    for i in range(0, len(vectors), batch_size):
        batch = vectors[i:i + batch_size]
        index.upsert(vectors=batch)

    logger.info(f"Upserted {len(vectors)} vectors to Pinecone for doc {doc_id}.")


def query_relevant_chunks(query_embedding: List[float], top_k: int = 8, document_ids: List[str] = None) -> List[dict]:
    """Retrieves the most semantically similar text chunks with metadata."""
    index = _get_index()
    query_args = {
        "vector": query_embedding,
        "top_k": top_k,
        "include_metadata": True
    }

    if document_ids:
        query_args["filter"] = {"document_id": {"$in": document_ids}}

    results = index.query(**query_args)

    chunks = [match["metadata"] for match in results["matches"]]
    logger.info(f"Retrieved {len(chunks)} relevant chunks from Pinecone.")
    return chunks
