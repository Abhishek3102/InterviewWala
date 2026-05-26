import os
import json
from google import genai
from google.genai import types

def evaluate_answer(question, answer, candidate_profile):
    """
    Evaluates the candidate's answer based on the question and candidate profile.
    Returns a JSON with scores and feedback.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)
    
    system_prompt = """
    You are an expert technical interviewer evaluating a candidate's answer.
    Evaluate the response based on:
    A. Technical Correctness (Score 1-10)
    B. Communication (Feedback string)
    C. Completeness (Feedback string)
    D. Improvement Suggestions (List of strings)

    Return ONLY a valid JSON object matching exactly this structure:
    {
      "technical_score": 8,
      "communication_feedback": "Clear explanation with good structure.",
      "completeness_feedback": "Missed scalability considerations.",
      "improvement_suggestions": ["Mention time complexity", "Discuss edge cases"]
    }
    """
    
    user_prompt = f"""
    Role: {candidate_profile.get('role')}
    
    Question: {question}
    Candidate's Answer: {answer}
    """
    
    try:
        response = client.models.generate_content(
            model="gemini-flash-lite-latest",
            contents=[
                types.Content(role="user", parts=[types.Part.from_text(text=system_prompt)]),
                types.Content(role="user", parts=[types.Part.from_text(text=user_prompt)])
            ],
            config=types.GenerateContentConfig(
                temperature=0.2,
                response_mime_type="application/json"
            )
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"Error evaluating answer: {e}")
        return {
            "technical_score": 5,
            "communication_feedback": "Unable to evaluate properly.",
            "completeness_feedback": "Evaluation failed.",
            "improvement_suggestions": []
        }
