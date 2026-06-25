import google.generativeai as genai
from backend.config import settings

genai.configure(api_key=settings.GOOGLE_API_KEY)

def classify_intent(message: str) -> str:
    """
    Classifies the user support ticket message into 'refund' or 'general' using Gemini.
    """
    model_name = "gemini-1.5-flash"
    try:
        model = genai.GenerativeModel(model_name)
    except Exception:
        model = genai.GenerativeModel("gemini-pro")

    prompt = f"""
    You are a customer support classification agent.
    Your task is to classify the intent of the following customer message into exactly one of these two categories:
    - refund (if the customer is asking for a refund, return, money back, cancellation of purchase, or disputing charges)
    - general (for any other inquiry like product queries, account issues, shipping status, reset password, instructions, greeting, etc.)

    Message: "{message}"

    Respond ONLY with the category name ("refund" or "general"). Do not write any other text, explanation, or code.
    """

    try:
        response = model.generate_content(prompt)
        intent = response.text.strip().lower()
        
        if "refund" in intent:
            return "refund"
        else:
            return "general"
    except Exception as e:
        print(f"Error classifying intent: {e}")
        # Simple local rule-based fallback if API is not working/unconfigured
        lower_message = message.lower()
        if any(w in lower_message for w in ["refund", "money back", "return item", "cancellation", "cancel purchase", "chargeback"]):
            return "refund"
        return "general"
