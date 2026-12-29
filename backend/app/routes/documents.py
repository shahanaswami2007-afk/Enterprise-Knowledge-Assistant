from fastapi import APIRouter, UploadFile, File, HTTPException
from pypdf import PdfReader
from docx import Document
from io import BytesIO
from datetime import datetime, timezone

from app.services.chunking import split_text
from app.database.connection import documents_collection
from app.services.embedding import generate_embedding

router = APIRouter()


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    filename = file.filename.lower()
    content = await file.read()

    if filename.endswith(".pdf"):
        reader = PdfReader(BytesIO(content))
        text = ""

        for page in reader.pages:
            text += page.extract_text() or ""

    elif filename.endswith(".docx"):
        document = Document(BytesIO(content))
        text = "\n".join(
            paragraph.text for paragraph in document.paragraphs
        )

    else:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported"
        )

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the document"
        )

    chunks = split_text(text)

    chunk_data = []

    for chunk in chunks:
        embedding = generate_embedding(chunk)

        chunk_data.append({
            "text": chunk,
            "embedding": embedding
        })

    document_data = {
        "filename": file.filename,
        "extracted_text": text,
        "chunks": chunk_data,
        "total_chunks": len(chunk_data),
        "uploaded_at": datetime.now(timezone.utc)
    }

    result = documents_collection.insert_one(document_data)

    return {
        "message": "Document uploaded and stored successfully",
        "document_id": str(result.inserted_id),
        "filename": file.filename,
        "extracted_characters": len(text),
        "total_chunks": len(chunk_data)
    }
@router.get("/list")
def get_uploaded_documents():

    documents = list(
        documents_collection.find(
            {},
            {
                "filename": 1,
                "total_chunks": 1,
                "uploaded_at": 1
            }
        ).sort("uploaded_at", -1)
    )

    for document in documents:
        document["_id"] = str(document["_id"])

    return documents