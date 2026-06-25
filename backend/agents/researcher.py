import json
import re
import google.generativeai as genai
from backend.config import settings

# Configure Gemini API
genai.configure(api_key=settings.GOOGLE_API_KEY)

def research_product(product_name: str) -> dict:
    """
    Performs market research on the given product name using Google Gemini.
    Returns a dictionary containing benefits, pain points, and target audience.
    """
    # Use gemini-1.5-flash as the standard fast free-tier model, fallback to gemini-pro if needed
    model_name = "gemini-1.5-flash"
    try:
        model = genai.GenerativeModel(model_name)
    except Exception:
        model = genai.GenerativeModel("gemini-pro")

    prompt = f"""
    You are an expert market researcher. Analyze the product: "{product_name}".
    Provide a detailed market analysis containing:
    1. Key benefits of the product (what makes it valuable).
    2. Customer pain points that this product solves.
    3. Target audience (who is most likely to buy this product).
    
    You MUST respond ONLY with a valid JSON object. Do not include markdown code block formatting (like ```json).
    The JSON structure MUST look exactly like this:
    {{
      "benefits": ["benefit 1", "benefit 2", "benefit 3"],
      "pain_points": ["pain point 1", "pain point 2", "pain point 3"],
      "target_audience": ["target group 1", "target group 2", "target group 3"]
    }}
    """

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean markdown code block if present
        if text.startswith("```"):
            # Extract JSON from code block
            match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
            if match:
                text = match.group(1).strip()

        data = json.loads(text)
        # Ensure all keys exist
        for key in ["benefits", "pain_points", "target_audience"]:
            if key not in data or not isinstance(data[key], list):
                data[key] = [f"Sample {key[:-1]} for {product_name}"]
        return data
        
    except Exception as e:
        print(f"Error in researcher agent: {e}")
        # Return fallback mock/structured response if API fails
        return {
            "benefits": [
                f"Simplifies {product_name} related tasks for users",
                "Highly customizable and user-friendly design",
                "Improves productivity and efficiency"
            ],
            "pain_points": [
                f"Current solutions for {product_name} are too complex",
                "Lack of automation in current workflows",
                "High cost of manual alternatives"
            ],
            "target_audience": [
                "E-commerce business owners",
                "Freelancers and independent consultants",
                "Tech-savvy professionals and early adopters"
            ]
        }
