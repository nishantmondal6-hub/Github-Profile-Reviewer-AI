
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
import os
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY not found in .env file")

client = Groq(api_key=api_key)

base_url = "https://api.github.com/users/"


def profile_review(profile_data):
    prompt = f"""
    You are a GitHub Profile Reviewer AI.

    Analyze this GitHub profile data:

    {profile_data}

    Give a detailed review.

    Include:
    1. Overall Profile Score out of 100
    2. Profile Strengths
    3. Areas to Improve
    4. Recommendations
    5. Final Verdict

    Be helpful, constructive, and beginner-friendly.
    """

    chat_completion = client.chat.completions.create(
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        model="openai/gpt-oss-120b",
    )

    return chat_completion.choices[0].message.content



@app.post("/review")
def get_user_info(request: dict):
    try:
        name = request.get("username", "").strip()

        if not name:
            return {"error": "Username is required"}

        response = requests.get(
            f"{base_url}{name}",
            headers={
                "Accept": "application/vnd.github+json",
                "User-Agent": "GitHub-Profile-Reviewer"
            },
            timeout=15
        )

        if response.status_code == 404:
            return {"error": "GitHub user not found!"}

        if response.status_code == 403:
            return {"error": "GitHub API rate limit reached. Try again later."}

        response.raise_for_status()

        profile_data = response.json()
        
        repos_response = requests.get(
            f"{base_url}{name}/repos",
            headers={
                "Accept": "application/vnd.github+json",
                "User-Agent": "GitHub-Profile-Reviewer"
                },
                
                params={"per_page": 100, "page": 1},
                
                timeout=15
                )

        repos_response.raise_for_status()
        
        repos = repos_response.json()
        
        total_stars = sum(
    repo.get("stargazers_count", 0) for repo in repos
)

        try:
            review = profile_review(profile_data)
        except Exception as ai_error:
            print("AI Review Error:", ai_error)
            review = "AI review temporarily unavailable."

        return {
            "username": name,
            "profile": profile_data,
            "review": review,
            "total_stars": total_stars
        }

    except requests.exceptions.RequestException as e:
        return {"error": f"GitHub API request failed: {str(e)}"}

    except Exception as e:
        print("Backend Error:", e)
        return {"error": "Something went wrong on the server."}
