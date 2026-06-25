from typing import TypedDict, Optional
import google.generativeai as genai
from langgraph.graph import StateGraph, END
from backend.config import settings
from backend.support.classifier import classify_intent

# Configure Gemini
genai.configure(api_key=settings.GOOGLE_API_KEY)

# Define State Structure
class AgentState(TypedDict):
    message: str
    days: int
    intent: Optional[str]
    approved: Optional[bool]
    response: Optional[str]

# Node 1: Classification
def classify_ticket(state: AgentState) -> dict:
    """Classifies the support ticket message into 'refund' or 'general'."""
    message = state.get("message", "")
    intent = classify_intent(message)
    return {"intent": intent}

# Node 2: Refund Policy Node
def handle_refund(state: AgentState) -> dict:
    """Applies the 14-day refund policy."""
    days = state.get("days", 0)
    if days <= 14:
        approved = True
        response_text = (
            f"Refund Approved. As your purchase was made {days} day(s) ago (within our 14-day refund window), "
            "we have approved your request. The transaction has been reversed, and you should see the funds "
            "refunded to your original payment method in 3-5 business days."
        )
    else:
        approved = False
        response_text = (
            f"Refund Denied. Our policy allows refunds only within 14 days of purchase. "
            f"Since your purchase was made {days} days ago, we are unable to process a refund at this time. "
            "If you are facing technical issues, please let us know how we can help you resolve them!"
        )
    return {"approved": approved, "response": response_text}

# Node 3: General Inquiries Node (Gemini response)
def handle_general(state: AgentState) -> dict:
    """Generates a helpful AI response for general customer support inquiries."""
    message = state.get("message", "")
    model_name = "gemini-1.5-flash"
    try:
        model = genai.GenerativeModel(model_name)
    except Exception:
        model = genai.GenerativeModel("gemini-pro")

    prompt = f"""
    You are an expert customer support assistant for SmartCommerce.
    A customer has sent the following message:
    "{message}"
    
    Please write a helpful, professional, polite, and clear customer support response.
    Keep the reply concise but detailed enough to answer their concerns.
    """
    
    try:
        response = model.generate_content(prompt)
        response_text = response.text.strip()
    except Exception as e:
        print(f"Error in general ticket generation: {e}")
        response_text = (
            "Thank you for contacting SmartCommerce Support. We have received your inquiry. "
            "A member of our customer service team is reviewing it and will get back to you with additional details shortly."
        )
        
    return {"approved": None, "response": response_text}

# Routing logic
def route_intent(state: AgentState) -> str:
    """Routes to refund or general node depending on classification."""
    intent = state.get("intent")
    if intent == "refund":
        return "refund"
    return "general"

# Constructing StateGraph
workflow = StateGraph(AgentState)

# Add Nodes
workflow.add_node("classify", classify_ticket)
workflow.add_node("refund", handle_refund)
workflow.add_node("general", handle_general)

# Set Entry Point
workflow.set_entry_point("classify")

# Add Conditional Edges
workflow.add_conditional_edges(
    "classify",
    route_intent,
    {
        "refund": "refund",
        "general": "general"
    }
)

# Add Edges to END
workflow.add_edge("refund", END)
workflow.add_edge("general", END)

# Compile the Workflow
support_graph = workflow.compile()

def process_support_ticket(message: str, days: int) -> dict:
    """
    Executes the LangGraph support bot workflow for a ticket.
    """
    initial_state = {
        "message": message,
        "days": days,
        "intent": None,
        "approved": None,
        "response": None
    }
    
    result = support_graph.invoke(initial_state)
    return {
        "intent": result.get("intent"),
        "approved": result.get("approved"),
        "days": result.get("days"),
        "response": result.get("response")
    }
