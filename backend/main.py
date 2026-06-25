import os
from datetime import datetime, timedelta
import random
from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.config import settings
from backend.database import engine, Base, get_db, SessionLocal
from backend.models.schemas import (
    APICallLog, RefundDecision, ProductLaunchRecord,
    ProductLaunchRequest, ProductLaunchResponse,
    SupportTicketRequest, SupportTicketResponse,
    MarketResearchResponse, SEOResponse, SocialMediaResponse
)
from backend.agents.researcher import research_product
from backend.agents.seo_writer import generate_seo
from backend.agents.social_media import generate_social_posts
from backend.support.graph import process_support_ticket

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartCommerce AI Suite API", version="1.0.0")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual frontend origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed Database with sample data if it's empty so charts look gorgeous instantly
def seed_database(db: Session):
    if db.query(APICallLog).count() == 0:
        print("Seeding database with mock data for analytics...")
        now = datetime.utcnow()
        
        # Seed API Call Logs for the last 7 days
        endpoints = ["/api/launch-product", "/api/support-ticket", "/api/stats"]
        for i in range(7):
            day = now - timedelta(days=i)
            # Create random number of logs per day
            num_logs = random.randint(5, 15)
            for _ in range(num_logs):
                db.add(APICallLog(
                    endpoint=random.choice(endpoints),
                    success=random.choice([True, True, True, False]), # 75% success rate
                    timestamp=day - timedelta(hours=random.randint(0, 23), minutes=random.randint(0, 59))
                ))
        
        # Seed Refund Decisions
        refund_messages = [
            ("I bought this yesterday but it doesn't fit my needs. Can I refund?", 1, True, "Refund Approved. As your purchase was made 1 day ago..."),
            ("Please refund, I ordered by mistake.", 3, True, "Refund Approved. As your purchase was made 3 days ago..."),
            ("Not happy with product. Refund please.", 10, True, "Refund Approved. As your purchase was made 10 days ago..."),
            ("I bought this last month but changed my mind.", 28, False, "Refund Denied. Our policy allows refunds only within 14 days..."),
            ("It's been 20 days and I want a return.", 20, False, "Refund Denied. Our policy allows refunds only within 14 days...")
        ]
        for msg, days, approved, resp in refund_messages:
            db.add(RefundDecision(
                approved=approved,
                days_since_purchase=days,
                message=msg,
                response=resp,
                timestamp=now - timedelta(days=random.randint(1, 5))
            ))

        # Seed Product Launches
        popular_products = [
            ("Eco Friendly Water Bottle", 8),
            ("Wireless Noise Cancelling Earbuds", 5),
            ("Ergonomic Office Chair", 3),
            ("Smart LED Desk Lamp", 2),
            ("Minimalist Leather Wallet", 2)
        ]
        for name, count in popular_products:
            db.add(ProductLaunchRecord(
                product_name=name,
                launch_count=count,
                last_launched=now - timedelta(days=random.randint(0, 4))
            ))
            
        db.commit()

# Run seed check on startup
db = SessionLocal()
try:
    seed_database(db)
finally:
    db.close()


# ==========================================
# Helpers
# ==========================================
def log_api_call(endpoint: str, success: bool, db: Session):
    """Log API calls asynchronously to keep endpoints responsive."""
    try:
        log = APICallLog(endpoint=endpoint, success=success, timestamp=datetime.utcnow())
        db.add(log)
        db.commit()
    except Exception as e:
        print(f"Failed to log API call: {e}")


# ==========================================
# API Endpoints
# ==========================================

@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    log_api_call("/api/health", True, db)
    return {"status": "healthy", "timestamp": datetime.utcnow()}


@app.post("/api/launch-product", response_model=ProductLaunchResponse)
def launch_product(request: ProductLaunchRequest, db: Session = Depends(get_db)):
    product_name = request.product_name.strip()
    if not product_name:
        log_api_call("/api/launch-product", False, db)
        raise HTTPException(status_code=400, detail="Product name cannot be empty")
        
    try:
        # 1. Researcher Agent runs
        research_data = research_product(product_name)
        
        # 2. SEO Writer Agent runs
        seo_data = generate_seo(product_name, research_data)
        
        # 3. Social Media Agent runs
        social_data = generate_social_posts(product_name, research_data)
        
        # Assemble Response
        response = ProductLaunchResponse(
            product_name=product_name,
            market_research=MarketResearchResponse(**research_data),
            seo_content=SEOResponse(**seo_data),
            social_media=SocialMediaResponse(**social_data)
        )
        
        # Track product launch count in Database
        record = db.query(ProductLaunchRecord).filter(
            ProductLaunchRecord.product_name == product_name
        ).first()
        
        if record:
            record.launch_count += 1
            record.last_launched = datetime.utcnow()
        else:
            new_record = ProductLaunchRecord(product_name=product_name, launch_count=1)
            db.add(new_record)
            
        db.commit()
        log_api_call("/api/launch-product", True, db)
        return response
        
    except Exception as e:
        db.rollback()
        log_api_call("/api/launch-product", False, db)
        print(f"Error launching product: {e}")
        raise HTTPException(status_code=500, detail=f"Internal agent error: {str(e)}")


@app.post("/api/support-ticket", response_model=SupportTicketResponse)
def support_ticket(request: SupportTicketRequest, db: Session = Depends(get_db)):
    message = request.message.strip()
    days = request.days
    
    if not message:
        log_api_call("/api/support-ticket", False, db)
        raise HTTPException(status_code=400, detail="Ticket message cannot be empty")
        
    try:
        # Run Support Bot via LangGraph Workflow
        result = process_support_ticket(message, days)
        
        # Log decision if the intent was refund
        if result["intent"] == "refund":
            decision = RefundDecision(
                approved=result["approved"],
                days_since_purchase=days,
                message=message,
                response=result["response"],
                timestamp=datetime.utcnow()
            )
            db.add(decision)
            db.commit()
            
        log_api_call("/api/support-ticket", True, db)
        return SupportTicketResponse(**result)
        
    except Exception as e:
        if result and result["intent"] == "refund":
            db.rollback()
        log_api_call("/api/support-ticket", False, db)
        print(f"Error processing support ticket: {e}")
        raise HTTPException(status_code=500, detail=f"Internal workflow error: {str(e)}")


@app.get("/api/stats")
def get_stats(days_range: int = 30, db: Session = Depends(get_db)):
    try:
        cutoff_date = datetime.utcnow() - timedelta(days=days_range)
        
        # 1. Total statistics cards
        total_calls = db.query(APICallLog).filter(APICallLog.timestamp >= cutoff_date).count()
        success_calls = db.query(APICallLog).filter(APICallLog.timestamp >= cutoff_date, APICallLog.success == True).count()
        total_launches = db.query(func.sum(ProductLaunchRecord.launch_count)).scalar() or 0
        total_refunds = db.query(RefundDecision).filter(RefundDecision.timestamp >= cutoff_date).count()
        
        # 2. API calls per day (Line Chart)
        # Using strftime to group by date
        daily_calls_query = db.query(
            func.strftime("%Y-%m-%d", APICallLog.timestamp).label("date"),
            func.count(APICallLog.id).label("count")
        ).filter(
            APICallLog.timestamp >= cutoff_date
        ).group_by(
            "date"
        ).order_by(
            "date"
        ).all()
        
        daily_calls = [{"date": r.date, "count": r.count} for r in daily_calls_query]
        
        # 3. Refund decisions (Pie Chart)
        refund_approvals = db.query(RefundDecision).filter(
            RefundDecision.timestamp >= cutoff_date, 
            RefundDecision.approved == True
        ).count()
        
        refund_denials = db.query(RefundDecision).filter(
            RefundDecision.timestamp >= cutoff_date, 
            RefundDecision.approved == False
        ).count()
        
        refund_data = [
            {"name": "Approved", "value": refund_approvals},
            {"name": "Denied", "value": refund_denials}
        ]
        
        # 4. Most popular products launched (Bar Chart)
        popular_products_query = db.query(
            ProductLaunchRecord.product_name,
            ProductLaunchRecord.launch_count
        ).order_by(
            ProductLaunchRecord.launch_count.desc()
        ).limit(5).all()
        
        popular_products = [
            {"name": r.product_name, "launches": r.launch_count} 
            for r in popular_products_query
        ]
        
        # 5. Success rate
        success_rate = round((success_calls / total_calls * 100), 1) if total_calls > 0 else 100.0
        
        log_api_call("/api/stats", True, db)
        return {
            "summary": {
                "total_api_calls": total_calls,
                "total_launches": total_launches,
                "total_refunds_processed": total_refunds,
                "success_rate": success_rate
            },
            "charts": {
                "daily_calls": daily_calls,
                "refunds": refund_data,
                "popular_products": popular_products
            }
        }
    except Exception as e:
        log_api_call("/api/stats", False, db)
        print(f"Error fetching stats: {e}")
        raise HTTPException(status_code=500, detail=f"Database aggregation error: {str(e)}")

# CLI running setup
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
