from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import List, Optional
from app.services.rag import ask_question
from app.database import get_db
from app.models import Session, Message
from sqlalchemy.orm import Session as DBSession
import logging
import json

router = APIRouter(prefix="/ask", tags=["Query"])
logger = logging.getLogger(__name__)

class QueryRequest(BaseModel):
    question: str = Field(..., description="The user's question about the uploaded document.", example="What is the main topic of this paper?")
    session_id: Optional[str] = Field(None, description="The chat session ID. If not provided, a new session is created.")
    document_ids: Optional[List[str]] = Field(None, description="Optional list of specific document IDs to restrict the search to.")

@router.post("")
async def ask_endpoint(data: QueryRequest, db: DBSession = Depends(get_db)):
    if not data.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
        
    try:
        # Handle Session
        if data.session_id:
            session = db.query(Session).filter(Session.id == data.session_id).first()
            if not session:
                session = Session(id=data.session_id, title=data.question[:30])
                db.add(session)
        else:
            session = Session(title=data.question[:30])
            db.add(session)
        
        db.commit()

        # Save user message
        user_msg = Message(session_id=session.id, role="user", content=data.question)
        db.add(user_msg)
        db.commit()
        
        # Get Answer and Citations
        result = ask_question(data.question, data.document_ids)
        answer = result.get("answer", "Error generating answer.")
        sources = result.get("sources", [])
        
        # Save assistant message
        assistant_msg = Message(
            session_id=session.id,
            role="assistant",
            content=answer,
            sources_json=json.dumps(sources)
        )
        db.add(assistant_msg)
        db.commit()

        return {
            "session_id": session.id,
            "answer": answer,
            "sources": sources
        }
    except Exception as e:
        logger.error(f"Query error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error during RAG process.")

@router.get("/sessions")
async def get_sessions(db: DBSession = Depends(get_db)):
    """Fetch all chat sessions ordered by updated_at."""
    sessions = db.query(Session).order_by(Session.updated_at.desc()).all()
    return [{"id": s.id, "title": s.title, "updatedAt": s.updated_at.isoformat()} for s in sessions]

@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str, db: DBSession = Depends(get_db)):
    """Deletes a chat session and its associated messages."""
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        db.delete(session)
        db.commit()
        return {"message": "Session deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting session {session_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete session")

@router.get("/sessions/{session_id}")
async def get_session_messages(session_id: str, db: DBSession = Depends(get_db)):
    """Fetch messages for a specific session."""
    messages = db.query(Message).filter(Message.session_id == session_id).order_by(Message.timestamp.asc()).all()
    formatted_msgs = []
    for m in messages:
        sources = []
        if m.sources_json:
            try:
                sources = json.loads(m.sources_json)
            except:
                pass
        formatted_msgs.append({
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "timestamp": m.timestamp.isoformat(),
            "sources": sources
        })
    return formatted_msgs
