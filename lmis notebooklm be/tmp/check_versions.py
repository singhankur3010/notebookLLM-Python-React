import openai
import pinecone
import google.generativeai as genai
import pypdf
import fastapi

print(f"OpenAI: {openai.__version__}")
# Pinecone check if its 3.0+ or not
try:
    from pinecone import Pinecone
    print("Pinecone: New API (3.0+)")
except ImportError:
    print("Pinecone: Old API (<3.0)")

print(f"Google GenAI: {genai.__version__}")
print(f"PyPDF: {pypdf.__version__}")
print(f"FastAPI: {fastapi.__version__}")
