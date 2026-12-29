import math

from app.services.embedding import generate_embedding
from app.database.connection import documents_collection


def cosine_similarity(vector_a, vector_b):

    dot_product = sum(
        a * b for a, b in zip(vector_a, vector_b)
    )

    magnitude_a = math.sqrt(sum(a * a for a in vector_a))
    magnitude_b = math.sqrt(sum(b * b for b in vector_b))

    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0

    return dot_product / (magnitude_a * magnitude_b)


def search_similar_chunks(query, top_k=3):

    query_embedding = generate_embedding(query)

    results = []

    documents = documents_collection.find(
        {},
        {"filename": 1, "chunks": 1}
    )

    for document in documents:

        for chunk in document.get("chunks", []):

            if not isinstance(chunk, dict):
                continue

            embedding = chunk.get("embedding")

            if not embedding:
                continue

            score = cosine_similarity(
                query_embedding,
                embedding
            )

            results.append({
                "filename": document["filename"],
                "text": chunk["text"],
                "similarity_score": float(score)
            })

    results.sort(
        key=lambda item: item["similarity_score"],
        reverse=True
    )

    return results[:top_k]