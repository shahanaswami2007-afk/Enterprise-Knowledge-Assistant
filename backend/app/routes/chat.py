from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime, timezone

from app.services.search import search_similar_chunks
from app.services.gemini_service import generate_answer
from app.database.connection import chat_history_collection

router = APIRouter()


class QuestionRequest(BaseModel):
    question: str


@router.post("/ask")
def ask_question(request: QuestionRequest):

    question = request.question

    results = search_similar_chunks(question, top_k=3)

    results = [
        result for result in results
        if result["similarity_score"] >= 0.2
    ]

    if not results:
        answer = "I couldn't find relevant information in the uploaded documents."
        sources = []

    else:
        context = "\n\n".join(
            result["text"] for result in results
        )

        answer = generate_answer(question, context)

        sources = []

        for result in results:
            sources.append({
                "filename": result["filename"],
                "similarity_score": round(result["similarity_score"], 3)
            })

    conversation = {
        "question": question,
        "answer": answer,
        "sources": sources,
        "created_at": datetime.now(timezone.utc)
    }

    chat_history_collection.insert_one(conversation)

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }
@router.get("/history")
def get_chat_history():

    conversations = list(
        chat_history_collection.find().sort(
            "created_at", -1
        )
    )

    for conversation in conversations:
        conversation["_id"] = str(conversation["_id"])

    return conversations