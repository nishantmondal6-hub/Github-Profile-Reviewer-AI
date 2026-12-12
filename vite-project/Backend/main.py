import os
import requests

from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq


BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_FILE, override=True)

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY not found in .env file")

client = Groq(api_key=GROQ_API_KEY)

base_url = "https://api.github.com/users/"
graphql_url = "https://api.github.com/graphql"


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
            return {
                "error": "GitHub API rate limit reached. Try again later."
            }

        response.raise_for_status()

        profile_data = response.json()

        repos_response = requests.get(
            f"{base_url}{name}/repos",
            headers={
                "Accept": "application/vnd.github+json",
                "User-Agent": "GitHub-Profile-Reviewer"
            },
            params={
                "per_page": 100,
                "page": 1
            },
            timeout=15
        )

        repos_response.raise_for_status()

        repos = repos_response.json()

        total_stars = sum(
            repo.get("stargazers_count", 0)
            for repo in repos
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
        print("Profile API Error:", e)
        return {"error": "GitHub profile request failed"}

    except Exception as e:
        print("Backend Error:", e)
        return {"error": "Something went wrong on the server."}


@app.post("/contributions")
def get_contributions(request: dict):

    try:
        username = request.get("username", "").strip()

        if not username:
            return {"error": "Username is required"}

        if not GITHUB_TOKEN:
            return {
                "error": "GitHub token not configured. Check your .env file."
            }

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
                                weekday
                            }
                        }
                    }
                }
            }
        }
        """

        response = requests.post(
            graphql_url,
            headers={
                "Authorization": f"Bearer {GITHUB_TOKEN}",
                "Accept": "application/vnd.github+json",
                "Content-Type": "application/json",
                "User-Agent": "GitHub-Profile-Reviewer"
            },
            json={
                "query": query,
                "variables": {
                    "username": username
                }
            },
            timeout=20
        )

        if response.status_code != 200:

            print("GitHub Status:", response.status_code)
            print("GitHub Response:", response.text)

            return {
                "error": "GitHub API request failed",
                "status_code": response.status_code,
                "details": response.text
            }

        result = response.json()

        if result.get("errors"):

            print("GraphQL Errors:", result["errors"])

            return {
                "error": "GitHub GraphQL error",
                "details": result["errors"]
            }

        user = result.get("data", {}).get("user")

        if not user:
            return {
                "error": "GitHub user not found"
            }

        calendar = user["contributionsCollection"]["contributionCalendar"]

        return {
            "username": username,
            "total_contributions": calendar["totalContributions"],
            "weeks": calendar["weeks"]
        }

    except requests.exceptions.Timeout:
        return {
            "error": "GitHub API request timed out. Try again."
        }

    except requests.exceptions.RequestException as e:
        print("Contribution API Error:", e)

        return {
            "error": "Could not connect to GitHub API"
        }

    except Exception as e:
        print("Contribution Backend Error:", e)

        return {
            "error": str(e)
        }
