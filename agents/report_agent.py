import os
import json
from google import genai
from google.genai import types

def generate_final_report(candidate_profile, interview_history, proctoring_summary):
    """
    Generates a comprehensive final report after the interview is complete.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)
    
    system_prompt = """
    You are an expert technical hiring manager. Based on the candidate's profile, interview history, and proctoring summary, generate a final evaluation report.
    
    Return ONLY a valid JSON object matching exactly this structure:
    {
      "technical_skills": {
         "Python": "Strong",
         "SQL": "Moderate",
         ...
      },
      "communication": "Clear communicator but needs concise responses...",
      "behavioral": "Maintained eye contact, professional demeanor...",
      "overall_confidence": "78%",
      "integrity_monitoring": "No cheating detected / Suspicious gaze shifts noted",
      "hiring_recommendation": "Recommended for Technical Round 2 / Not Recommended"
    }
    """
    
    history_text = ""
    for i, h in enumerate(interview_history):
        history_text += f"\nQ{i+1}: {h['question']}\nA{i+1}: {h['answer']}\nEval: {json.dumps(h.get('evaluation', {}))}\n"

    user_prompt = f"""
    Candidate Profile: {json.dumps(candidate_profile)}
    
    Proctoring Summary: {json.dumps(proctoring_summary)}
    
    Interview Session Logs:
    {history_text}
    """
    
    try:
        response = client.models.generate_content(
            model="gemini-flash-lite-latest",
            contents=[
                types.Content(role="user", parts=[types.Part.from_text(text=system_prompt)]),
                types.Content(role="user", parts=[types.Part.from_text(text=user_prompt)])
            ],
            config=types.GenerateContentConfig(
                temperature=0.3,
                response_mime_type="application/json"
            )
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"Error generating final report: {e}")
        return None
