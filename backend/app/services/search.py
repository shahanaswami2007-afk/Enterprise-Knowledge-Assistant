from sklearn.metrics.pairwise import cosine_similarity

from app.services.embedding import generate_embedding
from app.database.connection import documents_collection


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
                [query_embedding],
                [embedding]
            )[0][0]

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