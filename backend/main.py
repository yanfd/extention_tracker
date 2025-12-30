from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import base64
import os
import uuid
import json
from datetime import datetime

app = FastAPI(title="Extension Tracker API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure directories exist
os.makedirs("uploads", exist_ok=True)
os.makedirs("data", exist_ok=True)
ISSUES_FILE = "data/issues.json"

class IssueCreate(BaseModel):
    title: str
    description: str
    project: str
    screenshot: str  # Base64 data URL

@app.get("/")
def read_root():
    return {"message": "Extension Tracker API is running"}

@app.post("/issues")
def create_issue(issue: IssueCreate):
    try:
        # Decode and save screenshot
        # Data URL format: "data:image/png;base64,iVBORw..."
        if "," in issue.screenshot:
            header, encoded = issue.screenshot.split(",", 1)
            ext = header.split(";")[0].split("/")[1]
        else:
            encoded = issue.screenshot
            ext = "png"
        
        file_name = f"{uuid.uuid4()}.{ext}"
        file_path = os.path.join("uploads", file_name)
        
        with open(file_path, "wb") as f:
            f.write(base64.b64decode(encoded))
            
        # Save Issue Data
        new_issue = {
            "id": str(uuid.uuid4()),
            "title": issue.title,
            "description": issue.description,
            "project": issue.project,
            "screenshot_path": file_path,
            "created_at": datetime.now().isoformat(),
            "status": "open"
        }
        
        # Simple JSON append for MVP
        issues = []
        if os.path.exists(ISSUES_FILE):
            with open(ISSUES_FILE, "r") as f:
                try:
                    issues = json.load(f)
                except json.JSONDecodeError:
                    pass
        
        issues.append(new_issue)
        
        with open(ISSUES_FILE, "w") as f:
            json.dump(issues, f, indent=2)
            
        return {"code": 200, "msg": "Issue created successfully", "data": new_issue}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
