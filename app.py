from flask import Flask, render_template, request, jsonify
from groq import Groq
from dotenv import load_dotenv
import os

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

app = Flask(__name__)

SYSTEM_PROMPT = """
You are CodeNova AI.

Always answer professionally.

Use headings.

Use bullet points.

Give examples.

If the user asks for code,
return clean and well-formatted code.

Explain concepts simply.

Never give one-line answers.
"""


@app.route("/")
def home():
    return render_template("index.html")


# ================= AI CHAT =================

@app.route("/ask", methods=["POST"])
def ask():

    try:

        data = request.get_json()

        prompt = data.get("prompt", "")
        tool = data.get("tool", "chat")

        if tool == "roadmap":

            final_prompt = f"""
Create a complete learning roadmap.

Topic:
{prompt}

Include:

- Beginner
- Intermediate
- Advanced
- Projects
- Resources
"""

        elif tool == "review":

            final_prompt = f"""
Review this code.

Give:

- Mistakes
- Improvements
- Better Version

Code:

{prompt}
"""

        elif tool == "bug":

            final_prompt = f"""
Find the bug.

Explain:

- Why it happens
- Solution
- Correct Code

Bug:

{prompt}
"""

        elif tool == "project":

            final_prompt = f"""
Generate 10 unique software project ideas.

Technology:

{prompt}

Include:

- Project Name
- Description
- Difficulty
- Features
"""

        elif tool == "resume":

            final_prompt = f"""
Analyze this resume.

Give:

- Strengths
- Weaknesses
- Missing Skills
- ATS Score
- Suggestions

Resume:

{prompt}
"""

        elif tool == "interview":

            final_prompt = f"""
Conduct a technical interview.

Technology:

{prompt}

Ask questions and provide expected answers.
"""

        else:

            final_prompt = prompt

        completion = client.chat.completions.create(

            model="llama-3.3-70b-versatile",

            messages=[
                {
                    "role": "system",
                    "content": SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": final_prompt
                }
            ],

            temperature=0.7,
            max_tokens=2048

        )

        answer = completion.choices[0].message.content

        return jsonify({
            "response": answer
        })

    except Exception as e:

        return jsonify({
            "response": str(e)
        })


# ================= FILE UPLOAD =================

@app.route("/upload", methods=["POST"])
def upload():

    try:

        if "file" not in request.files:

            return jsonify({
                "response": "No file uploaded."
            })

        file = request.files["file"]

        text = file.read().decode("utf-8", errors="ignore")[:8000]

        completion = client.chat.completions.create(

            model="llama-3.3-70b-versatile",

            messages=[
                {
                    "role": "system",
                    "content": "Analyze this file. Summarize it, find bugs if any, and suggest improvements."
                },
                {
                    "role": "user",
                    "content": text
                }
            ],

            temperature=0.5,
            max_tokens=2048

        )

        answer = completion.choices[0].message.content

        return jsonify({
            "response": answer
        })

    except Exception as e:

        return jsonify({
            "response": str(e)
        })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
