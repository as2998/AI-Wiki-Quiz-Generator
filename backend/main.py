from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from scraper import scrape_wikipedia

app = FastAPI()

# Store quiz history (in-memory)
quiz_history = []

# Enable CORS so frontend can connect to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "AI Wiki Quiz Generator Backend Running"}

from pydantic import BaseModel

class QuizRequest(BaseModel):
    url: str

    # Save quiz to history
@app.post("/generate-quiz")
def generate_quiz(request: QuizRequest):
    url = request.url
    data = scrape_wikipedia(url)

    quiz = [
        {
            "question": f"What is the main topic of the article '{data['title']}'?",
            "options": [
                data["title"],
                "Technology",
                "Science",
                "History"
            ],
            "answer": data["title"],
            "difficulty": "easy",
            "explanation": "The article title represents the main topic."
        },
        {
            "question": "Which of the following best describes the article summary?",
            "options": [
                data["summary"][:60],
                "A sports event",
                "A fictional story",
                "A cooking recipe"
            ],
            "answer": data["summary"][:60],
            "difficulty": "medium",
            "explanation": "The summary is extracted from the Wikipedia introduction."
        }
    ]

    result = {
        "url": url,
        "title": data["title"],
        "summary": data["summary"],
        "sections": data["sections"],
        "quiz": quiz,
        "related_topics": data["sections"][:5]
    }

    # VERY IMPORTANT: Save to history
    quiz_history.append({
        "id": len(quiz_history) + 1,
        "title": data["title"],
        "url": url
    })

    return result


# 🔥 THIS FIXES YOUR HISTORY ERROR
@app.get("/history")
def get_history():
    return quiz_history