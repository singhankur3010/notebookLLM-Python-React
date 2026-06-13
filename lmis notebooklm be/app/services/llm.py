from openai import OpenAI
from app.config import settings
import logging
import json
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

def _get_client() -> OpenAI:
    if not settings.OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY is not set in .env")
    return OpenAI(api_key=settings.OPENAI_API_KEY)

def generate_answer_with_citations(context_chunks: List[dict], question: str) -> Dict[str, Any]:
    """Generate an answer with citations based ONLY on the provided context."""
    client = _get_client()
    system_prompt = """You are a helpful AI assistant. Answer the user's question accurately, deeply, and comprehensively using ONLY the provided context.
Provide extensive details and use markdown formatting for readability.
Return your response in valid JSON format ONLY, exactly matching this schema:
{
  "answer": "Your detailed answer formatted in markdown. Do not bound your answer to any specific number of lines - use as many lines as necessary to provide a thorough and appropriate answer.",
  "sources": [
    {
      "id": "unique-id",
      "documentName": "Name of the document",
      "page": 1,
      "excerpt": "A short exact quote from the document supporting this source"
    }
  ]
}
If the answer is not contained within the context, politely inform the user in the 'answer' field and leave 'sources' empty.
"""

    context_str = ""
    for i, chunk in enumerate(context_chunks):
        doc_name = chunk.get("filename", "Unknown")
        page = chunk.get("page_number", 1)
        text = chunk.get("text", "")
        context_str += f"--- Chunk {i+1} ---\nDocument: {doc_name} | Page: {page}\nText: {text}\n\n"

    user_prompt = f"Context:\n{context_str}\n\nQuestion: {question}\n\nAnswer (in JSON):"
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            response_format={"type": "json_object"}
        )
        clean_text = response.choices[0].message.content.strip()
        return json.loads(clean_text)
    except Exception as e:
        logger.error(f"Error generating answer with OpenAI: {str(e)}")
        return {
            "answer": "I encountered an error while processing your request.",
            "sources": []
        }

def generate_structured_json(prompt: str) -> Dict[str, Any]:
    """Helper to generate structured JSON from OpenAI."""
    client = _get_client()
    try:
        full_prompt = f"{prompt}\n\nReturn the result in valid JSON format ONLY. Do not include markdown code blocks or backticks."
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": full_prompt}],
            response_format={"type": "json_object"}
        )
        clean_text = response.choices[0].message.content.strip()
        return json.loads(clean_text)
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse OpenAI JSON output: {str(e)}")
        raise ValueError(f"OpenAI returned invalid JSON: {str(e)}")
    except Exception as e:
        logger.error(f"Error generating JSON with OpenAI: {str(e)}")
        raise e

def generate_summary(text: str) -> str:
    """Generate a concise summary of the document for the upload response."""
    client = _get_client()
    # Limit text to first 15000 characters to stay within context and save tokens safely
    truncated_text = text[:15000]
    prompt = f"Please provide a detailed summary of the following document. First, include a clear Heading. Then write the summary—ensure it spans approximately 10 to 12 lines if the text length permits, capturing major points thoroughly.\n\n{truncated_text}"
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}]
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Error generating summary: {str(e)}")
        return "A summary could not be generated at this time."
