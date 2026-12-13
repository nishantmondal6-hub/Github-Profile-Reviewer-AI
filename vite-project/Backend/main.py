import os
import json
import requests

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq

load_dotenv()

app = FastAPI(title="GitHub Profile Reviewer AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

client = Groq(api_key=GROQ_API_KEY)

github_headers = {
    "Accept": "application/vnd.github+json"
}

if GITHUB_TOKEN:
    github_headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"


class ReviewRequest(BaseModel):
    username: str


def profile_review(profile_data):
    prompt = f"""
You are an expert GitHub profile reviewer.

Analyze the following GitHub profile and provide:
1. A profile score from 0 to 100.
2. A detailed Markdown review.
3. Strengths of the profile.
4. Areas that need improvement.
5. Recommendations to improve the profile.

Profile Data:
{json.dumps(profile_data, indent=2)}

Return only valid JSON in this format:
{{
    "score": 85,
    "review": "Your detailed Markdown review"
}}
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert GitHub profile reviewer. Return valid JSON only."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        response_format={"type": "json_object"}
    )

    result = response.choices[0].message.content
    return json.loads(result)


@app.post("/review")
def review_github_profile(request: ReviewRequest):
    username = request.username.strip()

    if not username:
        raise HTTPException(status_code=400, detail="Username cannot be empty")

    profile_url = f"https://api.github.com/users/{username}"

    profile_response = requests.get(
        profile_url,
        headers=github_headers,
        timeout=15
    )

    if profile_response.status_code == 404:
        raise HTTPException(status_code=404, detail="GitHub user not found")

    if profile_response.status_code != 200:
        raise HTTPException(
            status_code=profile_response.status_code,
            detail="Failed to fetch GitHub profile"
        )

    profile = profile_response.json()

    repos_url = f"https://api.github.com/users/{username}/repos"

    repos_response = requests.get(
        repos_url,
        headers=github_headers,
        params={
            "per_page": 100,
            "page": 1,
            "sort": "updated"
        },
        timeout=15
    )

    if repos_response.status_code != 200:
        raise HTTPException(
            status_code=repos_response.status_code,
            detail="Failed to fetch repositories"
        )

    repos = repos_response.json()

    total_stars = sum(
        repo.get("stargazers_count", 0)
        for repo in repos
    )

    language_totals = {}

    for repo in repos:
        languages_url = repo.get("languages_url")

        if not languages_url:
            continue

        language_response = requests.get(
            languages_url,
            headers=github_headers,
            timeout=15
        )

        if language_response.status_code == 200:
            languages = language_response.json()

            for language, bytes_count in languages.items():
                language_totals[language] = (
                    language_totals.get(language, 0) + bytes_count
                )

    try:
        ai_result = profile_review({
    "profile": {
        "login": profile.get("login"),
        "bio": profile.get("bio"),
        "public_repos": profile.get("public_repos"),
        "followers": profile.get("followers"),
        "following": profile.get("following")
    },
    "repositories": [
        {
            "name": repo.get("name"),
            "description": repo.get("description"),
            "stars": repo.get("stargazers_count"),
            "language": repo.get("language")
        }
        for repo in repos[:5]
    ],
    "total_stars": total_stars,
    "languages": language_totals
})
        review = ai_result.get("review", "")
        profile_score = int(ai_result.get("score", 0))

        profile_score = max(0, min(100, profile_score))

    except Exception as e:
        review = f"AI review could not be generated: {str(e)}"
        profile_score = 0


    top_repos = sorted(
    repos,
    key=lambda repo: repo.get("stargazers_count", 0),
    reverse=True
)[:5]

    return {
        "username": username,
        "profile": profile,
        "review": review,
        "total_stars": total_stars,
        "profile_score": profile_score,
        "languages": language_totals,
        "top_repos": top_repos,
    }


@app.post("/contributions")
def get_contributions(request: ReviewRequest):
    username = request.username.strip()

    if not username:
        raise HTTPException(status_code=400, detail="Username cannot be empty")

    if not GITHUB_TOKEN:
        raise HTTPException(
            status_code=500,
            detail="GITHUB_TOKEN is missing from environment variables"
        )

    graphql_url = "https://api.github.com/graphql"

    query = """
    query($username: String!) {
        user(login: $username) {
            contributionsCollection {
                contributionCalendar {
                    totalContributions
                    weeks {
                        contributionDays {
                            date
                            contributionCount
                            color
                        }
                    }
                }
            }
        }
    }
    """

    graphql_headers = {
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "Content-Type": "application/json"
    }

    payload = {
        "query": query,
        "variables": {
            "username": username
        }
    }

    response = requests.post(
        graphql_url,
        headers=graphql_headers,
        json=payload,
        timeout=15
    )

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail="Failed to fetch contribution data"
        )

    data = response.json()

    if "errors" in data:
        raise HTTPException(
            status_code=400,
            detail=data["errors"]
        )

    user_data = data.get("data", {}).get("user")

    if not user_data:
        raise HTTPException(status_code=404, detail="GitHub user not found")

    calendar = user_data["contributionsCollection"]["contributionCalendar"]

    return {
        "username": username,
        "total_contributions": calendar["totalContributions"],
        "weeks": calendar["weeks"]
    }