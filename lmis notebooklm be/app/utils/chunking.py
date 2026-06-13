from langchain_text_splitters import RecursiveCharacterTextSplitter
from typing import List, Dict, Any

def chunk_text(pages_data: List[Dict[str, Any]], chunk_size: int = 1000, chunk_overlap: int = 100) -> List[Dict[str, Any]]:
    """
    Splits text into chunks while preserving page number metadata.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        is_separator_regex=False,
    )
    
    chunks_with_metadata = []
    
    for page in pages_data:
        page_num = page.get("page_number", 1)
        text = page.get("text", "")
        if not text.strip():
            continue
            
        chunks = text_splitter.split_text(text)
        for chunk in chunks:
            chunks_with_metadata.append({
                "text": chunk,
                "page_number": page_num
            })
            
    return chunks_with_metadata
