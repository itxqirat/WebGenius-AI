from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from agents.planner import planning_agent


load_dotenv()

app = FastAPI(
    title="WebGenius AI",
    description="Agentic AI Website Builder",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=10, max_length=5000)


@app.get("/")
def home():
    return {
        "message": "Welcome to WebGenius AI!",
        "status": "Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


class EditRequest(BaseModel):
    prompt: str = Field(min_length=10, max_length=5000)
    edit_prompt: str = Field(min_length=3, max_length=2000)
@app.post("/generate")
def generate_website(request: GenerateRequest):

    try:
        result = planning_agent(request.prompt)

        return {
            "status": "completed",

            "website_plan": result.model_dump(),

            "website_code": {
                "html": result.html_code,
                "css": result.css_code,
                "javascript": result.javascript_code,
                "page_files": [
                    page.model_dump()
                    for page in result.page_files
                ]
            }
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
@app.post("/edit")
def edit_website(request: EditRequest):
    try:
        combined_prompt = f"""
        Original website requirements:
        {request.prompt}

        User requested these changes:
        {request.edit_prompt}

        Update the website while preserving its existing
        pages, design consistency and functionality.
        """

        result = planning_agent(combined_prompt)

        return {
            "status": "completed",
            "website_plan": result.model_dump(),
            "website_code": {
                "html": result.html_code,
                "css": result.css_code,
                "javascript": result.javascript_code,
                "page_files": [
                    page.model_dump()
                    for page in result.page_files
                ]
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))