from app.services.embedding import get_single_embedding
from app.services.pinecone_db import query_relevant_chunks
from app.services.llm import generate_answer_with_citations
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

def ask_question(question: str, document_ids: List[str] = None) -> Dict[str, Any]:
    """
    RAG Orchestration: Embedding -> Pinecone Retrieve -> Gemini Answer (with Citations).
    """
    try:
        # Get query vector
        query_embedding = get_single_embedding(question)
        
        # Retrieve context (chunks now include metadata like document_id, page_number)
        relevant_chunks = query_relevant_chunks(query_embedding, top_k=8, document_ids=document_ids)
        
        # Guard for empty context
        if not relevant_chunks:
            return {
                "answer": "The document does not contain information to answer this question.",
                "sources": []
            }
            
        # Generate answer with citations
        result = generate_answer_with_citations(relevant_chunks, question)
        return result
    except Exception as e:
        logger.error(f"Error in RAG process: {str(e)}")
        return {
            "answer": "I encountered an error during the RAG orchestration.",
            "sources": []
        }
