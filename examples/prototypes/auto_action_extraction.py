"""
Prototype: Auto-Action Extraction → AINEP ComposeEmail Intent

Requirements:
  pip install openai numpy

Note: This uses OpenAI APIs. Set OPENAI_API_KEY in your environment.
"""

import json
import base64
import struct
from typing import Dict, Any

import numpy as np
import openai


def generate_embedding(text: str) -> str:
    """Generate 1536-dim embedding for semantic matching (AINP/AINEP)."""
    try:
        resp = openai.embeddings.create(model="text-embedding-3-small", input=text)
        embedding = resp.data[0].embedding  # List of floats
        float32_bytes = struct.pack(f"{len(embedding)}f", *embedding)
        return base64.b64encode(float32_bytes).decode("utf-8")
    except Exception as e:
        raise ValueError(f"Failed to generate embedding: {e}")


def extract_actions(email_body: str) -> Dict[str, Any]:
    """LLM-powered extraction: Parse email for actions, generate AINEP intent."""
    prompt = f"""
    Analyze this email body and extract actionable intents for an AI agent.
    Output JSON with:
    - action_type: e.g., "schedule_meeting", "request_quote"
    - details: Key fields (e.g., time, cost, parties)
    - draft_reply: Suggested response body
    - urgency: "low"|"medium"|"high"

    Body: {email_body}
    """

    try:
        response = openai.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
        )

        extracted = json.loads(response.choices[0].message.content)
    except Exception as e:
        raise ValueError(f"Failed to extract actions: {e}")

    draft_text = extracted["draft_reply"]
    embedding = generate_embedding(draft_text)

    intent = {
        "@context": "https://demail.ai/contexts/email/v1",
        "@type": "ComposeEmail",
        "version": "1.0.0",
        "embedding": embedding,
        "semantics": {
            "to": ["joefix@demail.ai"],
            "subject": f"Re: {extracted['action_type'].title()} - Action Required",
            "body": extracted["draft_reply"],
            "format": "markdown",
            "constraints": {"requires_receipt": True, "encrypt": True},
        },
        "budget": {"max_credits": 2, "max_rounds": 3, "timeout_ms": 30000},
    }

    return {"extracted_action": extracted, "ainep_intent": intent}


if __name__ == "__main__":
    # Example Usage: Simulate a plumber quote email
    email_body = (
        """
Hi eprasad7@demail.ai,

Thanks for the leak inquiry. I can fix it tomorrow at 2pm for $120 (eco-parts included).
Let me know if that works—Joe from Joe's Plumbing.
"""
    )

    result = extract_actions(email_body)
    print("Extracted Action:", json.dumps(result["extracted_action"], indent=2))
    print("\nGenerated AINEP Intent:", json.dumps(result["ainep_intent"], indent=2))

