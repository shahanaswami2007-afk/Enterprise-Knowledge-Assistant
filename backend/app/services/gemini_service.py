import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key)


def generate_answer(question, context):

    prompt = f"""
    You are an Enterprise Knowledge Assistant.

    Answer the user's question using only the provided context.

    If the answer is not available in the context,
    clearly say that the uploaded documents do not contain
    enough information.

    Context:
    {context}

    User Question:
    {question}

    Answer:
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return response.text
