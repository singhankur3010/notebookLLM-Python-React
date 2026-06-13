from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.generator import generate_infographic_data, generate_mindmap_data
from app.services.pinecone_db import query_relevant_chunks
from app.services.embedding import get_single_embedding
import logging

router = APIRouter(prefix="/visuals", tags=["Visualizations"])
logger = logging.getLogger(__name__)

class VisualRequest(BaseModel):
    topic: Optional[str] = "main document summary"

def get_context_for_visuals(topic: str) -> str:
    """
    Helper to get the top relevant context for generating a visual.
    """
    try:
        if topic == "main document summary" or not topic:
             # If generic, just fetch more chunks to get a broad overview
             embedding = get_single_embedding("general overview and key data points")
             chunks = query_relevant_chunks(embedding, top_k=20)
        else:
            embedding = get_single_embedding(topic)
            chunks = query_relevant_chunks(embedding, top_k=15)
        
        return "\n".join(chunks)
    except Exception as e:
        logger.error(f"Context retrieval for visuals failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve document context.")


@router.post("/infographic")
async def infographic_endpoint(data: VisualRequest):
    """
    Endpoint: POST /visuals/infographic
    Generates structured JSON for an infographic.
    """
    context = get_context_for_visuals(data.topic)
    try:
        result = generate_infographic_data(context, data.topic)
        return result
    except Exception as e:
        logger.error(f"Infographic generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Generation failed.")

@router.post("/mindmap")
async def mindmap_endpoint():
    """
    Endpoint: POST /visuals/mindmap
    Generates hierarchical JSON for a mindmap.
    """
    context = get_context_for_visuals("overall document structure")
    try:
        result = generate_mindmap_data(context)
        return result
    except Exception as e:
        logger.error(f"Mindmap generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Generation failed.")
