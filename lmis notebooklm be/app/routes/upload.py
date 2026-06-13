from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pydantic import BaseModel, Field
import shutil
import os
import logging
from app.services.parser import parse_document
from app.utils.chunking import chunk_text
from app.services.embedding import get_embeddings
from app.services.pinecone_db import upsert_vectors, delete_document_vectors
from app.services.llm import generate_summary
from app.database import get_db
from app.models import Document
from sqlalchemy.orm import Session
import uuid

router = APIRouter(prefix="/upload", tags=["Upload"])
logger = logging.getLogger(__name__)

SUPPORTED_EXTENSIONS = [".pdf", ".docx", ".doc", ".pptx", ".xlsx", ".csv", ".txt", ".md"]

@router.post(
    "",
    summary="Upload Document",
    description="""
    Upload a document. The system will:
    1. Parse the text from the file.
    2. Split it into semantic chunks with metadata.
    3. Generate embeddings using fastembed.
    4. Store metadata in SQLite and vectors in Pinecone.
    """
)
async def upload_document(
    file: UploadFile = File(..., description="The file to upload and process."),
    db: Session = Depends(get_db)
):
    """
    Endpoint: POST /upload
    Handles document processing, vectorization, and storage.
    """
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Supported types: {', '.join(SUPPORTED_EXTENSIONS)}")
        
    temp_file = f"temp_{file.filename}"
    
    try:
        # Save temp file
        with open(temp_file, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Parse Document
        pages_data = parse_document(temp_file, ext.replace(".", ""))
        
        # Split into chunks
        chunks_data = chunk_text(pages_data)
        
        # Get just the text for embedding
        texts_to_embed = [chunk["text"] for chunk in chunks_data]
        
        # Batch Embed
        embeddings = get_embeddings(texts_to_embed)
        
        # Create Document record in DB
        doc_id = str(uuid.uuid4())
        new_doc = Document(id=doc_id, filename=file.filename, file_type=ext.replace(".", ""))
        db.add(new_doc)
        db.commit()
        
        # Insert data in Pinecone
        upsert_vectors(chunks_data, embeddings, doc_id, file.filename)
        
        # Generate document summary (using first chunk of text to save tokens)
        summary_text = " ".join([p["text"] for p in pages_data])[:15000]
        summary = generate_summary(summary_text)
        
        return {
            "message": "File processed successfully.",
            "document_id": doc_id,
            "filename": file.filename,
            "chunks": len(chunks_data),
            "summary": summary
        }
        
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_file):
            os.remove(temp_file)

class TextUploadRequest(BaseModel):
    text: str = Field(..., description="The long text content to upload and process.")

@router.post(
    "/text",
    summary="Upload Raw Text",
    description="""
    Upload long raw text directly. The system will:
    1. Split it into semantic chunks.
    2. Generate embeddings.
    3. Store data.
    """
)
async def upload_text(data: TextUploadRequest, db: Session = Depends(get_db)):
    """
    Endpoint: POST /upload/text
    Handles raw text processing.
    """
    if not data.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
        
    try:
        pages_data = [{"page_number": 1, "text": data.text}]
        chunks_data = chunk_text(pages_data)
        texts_to_embed = [chunk["text"] for chunk in chunks_data]
        embeddings = get_embeddings(texts_to_embed)
        
        doc_id = str(uuid.uuid4())
        new_doc = Document(id=doc_id, filename="Pasted Text", file_type="txt")
        db.add(new_doc)
        db.commit()
        
        upsert_vectors(chunks_data, embeddings, doc_id, "Pasted Text")
        
        summary = generate_summary(data.text[:15000])
        
        return {
            "message": "Text processed successfully.",
            "document_id": doc_id,
            "chunks": len(chunks_data),
            "summary": summary
        }
        
    except Exception as e:
        logger.error(f"Text upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{doc_id}")
async def delete_document(doc_id: str, db: Session = Depends(get_db)):
    """Deletes a document by ID."""
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    try:
        delete_document_vectors(doc_id)
        db.delete(doc)
        db.commit()
        return {"message": "Document deleted successfully"}
    except Exception as e:
        logger.error(f"Delete error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete document")

@router.get("/documents")
async def get_documents(db: Session = Depends(get_db)):
    """Fetch all uploaded documents."""
    docs = db.query(Document).order_by(Document.upload_date.desc()).all()
    return [{
        "id": d.id,
        "name": d.filename,
        "type": d.file_type,
        "upload_date": d.upload_date.isoformat(),
        "status": "ready"
    } for d in docs]
