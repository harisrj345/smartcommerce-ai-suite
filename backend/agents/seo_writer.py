import json
import re
import google.generativeai as genai
from backend.config import settings

genai.configure(api_key=settings.GOOGLE_API_KEY)

def generate_seo(product_name: str, research_data: dict) -> dict:
    """
    Generates SEO content (Title, Description, Keywords) for the product based on market research.
    """
    model_name = "gemini-1.5-flash"
    try:
        model = genai.GenerativeModel(model_name)
    except Exception:
        model = genai.GenerativeModel("gemini-pro")

    prompt = f"""
    You are an expert SEO copywriter. Generate SEO content for the product: "{product_name}".
    Here is the market research data:
    Benefits: {research_data.get('benefits', [])}
    Pain Points: {research_data.get('pain_points', [])}
    Target Audience: {research_data.get('target_audience', [])}
    
    Please provide:
    1. A catchy, SEO-optimized title (under 60 characters).
    2. A compelling meta description (under 160 characters) explaining the product value.
    3. A list of 5-8 relevant search keywords.
    
    You MUST respond ONLY with a valid JSON object. Do not include markdown code block formatting (like ```json).
    The JSON structure MUST look exactly like this:
    {{
      "title": "SEO Optimized Product Title",
      "description": "Meta description detailing benefits and audience",
      "keywords": ["keyword 1", "keyword 2", "keyword 3", "keyword 4", "keyword 5"]
    }}
    """

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean markdown code block if present
        if text.startswith("```"):
            match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
            if match:
                text = match.group(1).strip()

        data = json.loads(text)
        # Verify schema
        for key in ["title", "description"]:
            if key not in data or not isinstance(data[key], str):
                data[key] = f"Optimized {key} for {product_name}"
        if "keywords" not in data or not isinstance(data["keywords"], list):
            data["keywords"] = [product_name.lower(), "ecommerce", "buy online"]
        return data
        
    except Exception as e:
        print(f"Error in SEO writer agent: {e}")
        # Return fallback mock response
        return {
            "title": f"Buy {product_name} Online - Ultimate Solution",
            "description": f"Discover {product_name}. The perfect choice for target audiences seeking high efficiency, user-friendly options, and automated setups.",
            "keywords": [
                product_name.lower(),
                "shop online",
                "premium solution",
                "smart commerce",
                "automation tool"
            ]
        }
