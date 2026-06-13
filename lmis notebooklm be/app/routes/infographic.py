from fastapi import APIRouter
from app.services.llm import generate_answer

router = APIRouter()

@router.post("/infographic")
async def generate(data: dict):
    content = data.get("content")

    prompt = f"""
    Convert this into infographic JSON with:
    title, sections, icons, stats

    Content:
    {content}
    """

    result = generate_answer("", prompt)

    return {"infographic": result}
