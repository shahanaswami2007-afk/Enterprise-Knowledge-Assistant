from app.database.connection import documents_collection
from app.services.embedding import generate_embedding


def reembed_documents():

    documents = documents_collection.find(
        {},
        {"filename": 1, "chunks": 1}
    )

    updated_count = 0

    for document in documents:

        chunks = document.get("chunks", [])

        for chunk in chunks:

            if not isinstance(chunk, dict):
                continue

            text = chunk.get("text")

            if not text:
                continue

            print(f"Updating embedding for: {document['filename']}")

            chunk["embedding"] = generate_embedding(text)

        documents_collection.update_one(
            {"_id": document["_id"]},
            {"$set": {"chunks": chunks}}
        )

        updated_count += 1

    print(f"\nSuccessfully updated {updated_count} documents!")


if __name__ == "__main__":
    reembed_documents()