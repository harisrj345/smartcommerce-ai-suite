from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from pydantic import BaseModel
from backend.database import Base

# ==========================================
# SQLAlchemy Models (SQLite Database)
# ==========================================

class APICallLog(Base):
    __tablename__ = "api_call_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    endpoint = Column(String, index=True)
    success = Column(Boolean, default=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

class RefundDecision(Base):
    __tablename__ = "refund_decisions"
    
    id = Column(Integer, primary_key=True, index=True)
    approved = Column(Boolean)
    days_since_purchase = Column(Integer)
    message = Column(String)
    response = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

class ProductLaunchRecord(Base):
    __tablename__ = "product_launch_records"
    
    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, unique=True, index=True)
    launch_count = Column(Integer, default=1)
    last_launched = Column(DateTime, default=datetime.utcnow)


# ==========================================
# Pydantic Schemas (Request/Response validation)
# ==========================================

class ProductLaunchRequest(BaseModel):
    product_name: str

class MarketResearchResponse(BaseModel):
    benefits: list[str]
    pain_points: list[str]
    target_audience: list[str]

class SEOResponse(BaseModel):
    title: str
    description: str
    keywords: list[str]

class SocialMediaResponse(BaseModel):
    instagram_post: str
    facebook_post: str
    hashtags: list[str]

class ProductLaunchResponse(BaseModel):
    product_name: str
    market_research: MarketResearchResponse
    seo_content: SEOResponse
    social_media: SocialMediaResponse

class SupportTicketRequest(BaseModel):
    message: str
    days: int

class SupportTicketResponse(BaseModel):
    intent: str  # "refund" or "general"
    approved: bool | None  # null for general inquiries
    days: int
    response: str
