
import requests
import os
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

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

def get_user_info(name):
    url = f"{base_url}{name}"

    response = requests.get(
        url,
        headers={
            "Accept": "application/vnd.github+json"
        },
        timeout=15
    )

    if response.status_code == 404:
        print("GitHub user not found!")
        return

    if response.status_code != 200:
        print("Error fetching GitHub profile:", response.status_code)
        return

    data = response.json()

    review = profile_review(data)

    print("\n===== GITHUB PROFILE REVIEW =====\n")
    print(review)

user_name = "nishantmondal6-hub"

get_user_info(user_name)
