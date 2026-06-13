from pypdf import PdfReader
import docx
import pptx
import openpyxl
import pandas as pd
import logging
import os
import base64
import io
from typing import List, Dict, Any

logger = logging.getLogger(__name__)


def _image_to_base64(image) -> str:
    """Convert a PIL image to a base64-encoded PNG string."""
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def _ocr_page_with_gpt_vision(image, page_number: int) -> str:
    """
    Use GPT-4o Vision to extract text from a scanned page image.
    Falls back to empty string if vision call fails.
    """
    from openai import OpenAI
    from app.config import settings

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    image_b64 = _image_to_base64(image)

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                "This is a scanned page from a document. "
                                "Please extract ALL text from this image exactly as it appears, "
                                "preserving the original structure, headings, bullet points, tables, and formatting. "
                                "Return ONLY the extracted text with no additional commentary."
                            )
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/png;base64,{image_b64}",
                                "detail": "high"
                            }
                        }
                    ]
                }
            ],
            max_tokens=4096
        )
        extracted = response.choices[0].message.content.strip()
        logger.info(f"GPT-4o Vision extracted text from page {page_number}.")
        return extracted
    except Exception as e:
        logger.warning(f"GPT-4o Vision OCR failed for page {page_number}: {e}")
        return ""


def extract_text_from_pdf(file_path: str) -> List[Dict[str, Any]]:
    """
    Extracts text and page numbers from a PDF.
    - For digital PDFs: uses pypdf for fast, accurate text extraction.
    - For scanned/image PDFs: falls back to GPT-4o Vision OCR.
    """
    pages_data = []
    try:
        reader = PdfReader(file_path)
        pages_with_text = []
        pages_without_text = []

        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text and text.strip():
                pages_with_text.append(i)
                pages_data.append({"page_number": i + 1, "text": text.strip()})
            else:
                pages_without_text.append(i)
                pages_data.append({"page_number": i + 1, "text": ""})

        # If NO pages had extractable text, treat as fully scanned PDF
        if not pages_with_text and pages_without_text:
            logger.info(f"PDF appears fully scanned ({len(pages_without_text)} pages). Using GPT-4o Vision OCR...")
            try:
                from pdf2image import convert_from_path
                images = convert_from_path(file_path, dpi=200)
                pages_data = []
                for i, image in enumerate(images):
                    text = _ocr_page_with_gpt_vision(image, i + 1)
                    pages_data.append({"page_number": i + 1, "text": text})
            except Exception as convert_e:
                logger.error(f"pdf2image conversion failed: {convert_e}. Returning empty pages.")

        # If SOME pages had text but others didn't (mixed PDF), OCR only the blank pages
        elif pages_without_text:
            logger.info(f"{len(pages_without_text)} blank pages detected. Running GPT-4o Vision on them...")
            try:
                from pdf2image import convert_from_path
                images = convert_from_path(file_path, dpi=200)
                for page_idx in pages_without_text:
                    if page_idx < len(images):
                        text = _ocr_page_with_gpt_vision(images[page_idx], page_idx + 1)
                        pages_data[page_idx]["text"] = text
            except Exception as convert_e:
                logger.warning(f"Partial OCR failed: {convert_e}")

        return pages_data

    except Exception as e:
        logger.error(f"Error extracting text from PDF: {str(e)}")
        raise e


def extract_text_from_docx(file_path: str) -> List[Dict[str, Any]]:
    try:
        doc = docx.Document(file_path)
        full_text = []
        for para in doc.paragraphs:
            if para.text.strip():
                full_text.append(para.text.strip())
        return [{"page_number": 1, "text": "\n".join(full_text)}]
    except Exception as e:
        logger.error(f"Error extracting text from DOCX: {e}")
        raise e


def extract_text_from_pptx(file_path: str) -> List[Dict[str, Any]]:
    try:
        prs = pptx.Presentation(file_path)
        slides_data = []
        for i, slide in enumerate(prs.slides):
            text = []
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text.append(shape.text.strip())
            if text:
                slides_data.append({"page_number": i + 1, "text": "\n".join(text)})
        return slides_data
    except Exception as e:
        logger.error(f"Error extracting text from PPTX: {e}")
        raise e


def extract_text_from_xlsx(file_path: str) -> List[Dict[str, Any]]:
    try:
        df = pd.read_excel(file_path)
        return [{"page_number": 1, "text": df.to_string(index=False)}]
    except Exception as e:
        logger.error(f"Error extracting text from XLSX: {e}")
        raise e


def extract_text_from_txt_or_md(file_path: str) -> List[Dict[str, Any]]:
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            text = f.read()
            return [{"page_number": 1, "text": text.strip()}]
    except Exception as e:
        logger.error(f"Error extracting text from TXT/MD: {e}")
        raise e


def parse_document(file_path: str, file_type: str) -> List[Dict[str, Any]]:
    """Router to parse document based on type."""
    ext = file_type.lower()
    if ext == "pdf":
        return extract_text_from_pdf(file_path)
    elif ext in ["docx", "doc"]:
        return extract_text_from_docx(file_path)
    elif ext == "pptx":
        return extract_text_from_pptx(file_path)
    elif ext in ["xlsx", "csv"]:
        return extract_text_from_xlsx(file_path)
    elif ext in ["txt", "md"]:
        return extract_text_from_txt_or_md(file_path)
    else:
        raise ValueError(f"Unsupported file type: {ext}")
