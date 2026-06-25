import json
import re
import google.generativeai as genai
from backend.config import settings

genai.configure(api_key=settings.GOOGLE_API_KEY)

def generate_social_posts(product_name: str, research_data: dict) -> dict:
    """
    Generates social media content (Instagram post, Facebook post, and hashtags) for the product.
    """
    model_name = "gemini-1.5-flash"
    try:
        model = genai.GenerativeModel(model_name)
    except Exception:
        model = genai.GenerativeModel("gemini-pro")

    prompt = f"""
    You are an expert social media manager. Create engaging posts for the product: "{product_name}".
    Market research:
    Benefits: {research_data.get('benefits', [])}
    Pain Points: {research_data.get('pain_points', [])}
    Target Audience: {research_data.get('target_audience', [])}
    
    Please provide:
    1. An Instagram post (including emojis, hook, benefit highlights, and call to action).
    2. A Facebook post (slightly more descriptive and detailed, highlighting how it solves pain points, with CTA).
    3. A list of 5-10 relevant trending hashtags (do not include the '#' symbol, just the words).
    
    You MUST respond ONLY with a valid JSON object. Do not include markdown code block formatting (like ```json).
    The JSON structure MUST look exactly like this:
    {{
      "instagram_post": "Insta post copy here with emojis...",
      "facebook_post": "Facebook post copy here with emojis...",
      "hashtags": ["brandname", "shoplocal", "trending"]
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
        for key in ["instagram_post", "facebook_post"]:
            if key not in data or not isinstance(data[key], str):
                data[key] = f"Check out our new {product_name}! Launching now."
        if "hashtags" not in data or not isinstance(data["hashtags"], list):
            data["hashtags"] = [product_name.lower().replace(" ", ""), "launch", "ecommerce"]
        return data
        
    except Exception as e:
        print(f"Error in social media agent: {e}")
        # Return fallback mock response
        clean_tag = product_name.lower().replace(" ", "")
        return {
            "instagram_post": f"🚀 Say goodbye to complex setups! Introducing {product_name} ✨.\n\nDesigned specifically for our community, it solves your biggest pain points while delivering top tier efficiency. Tap the link in our bio to shop now! 🛍️",
            "facebook_post": f"We are thrilled to launch {product_name}! 🎉\n\nStruggling with slow workflows and inefficient tools? {product_name} is here to solve those exact problems, built from the ground up for freelancers and professionals alike. Enjoy premium quality, easy setup, and 24/7 reliability.\n\n👉 Click the link below to get yours today!",
            "hashtags": [
                clean_tag,
                "newrelease",
                "productivity",
                "innovation",
                "shopnow",
                "onlineshopping"
            ]
        }
