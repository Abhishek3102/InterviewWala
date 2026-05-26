import os
import json
from google import genai
from google.genai import types

def generate_next_question(candidate_profile, interview_history, current_difficulty):
    """
    Generates the next interview question based on the candidate's profile and previous answers.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)
    
    # Format history
    history_text = "None"
    if interview_history:
        history_text = ""
        for i, h in enumerate(interview_history):
            history_text += f"\nQ{i+1}: {h['question']}\nA{i+1}: {h['answer']}\nScore: {h.get('score', 'N/A')}\n"

    system_prompt = """
    You are an expert technical interviewer.
    Your task:
    - Conduct realistic, dynamic interviews.
    - Ask role-specific questions based on the candidate's resume.
    - Adapt difficulty dynamically.
    - VERY IMPORTANT: Carefully analyze the candidate's previous answer in the interview history. 
    - IF their last answer was vague, lacked depth, or introduced an interesting technical concept, you MUST ask a specific follow-up question diving deeper into what they just said. Do NOT switch to a new topic until you are satisfied with their depth of knowledge.
    - IF they answered perfectly or the topic is exhausted, move on to a new topic from their resume.
    - Never repeat questions.
    
    Rules:
    - One question at a time.
    - Ask concise but realistic questions.
    - Questions should feel like a real conversation.
    - Keep a professional tone.
    - Return ONLY the question string, nothing else. No formatting.
    """

    user_prompt = f"""
    Role: {candidate_profile.get('role')}
    Candidate Skills: {', '.join(candidate_profile.get('skills', []))}
    Projects: {', '.join(candidate_profile.get('projects', []))}
    
    Current Difficulty Target: {current_difficulty}
    
    Previous Interview History (for context/follow-ups):
    {history_text}
    
    Generate the NEXT interview question.
    """

    try:
        response = client.models.generate_content(
            model="gemini-flash-lite-latest",
            contents=[
                types.Content(role="user", parts=[types.Part.from_text(text=system_prompt)]),
                types.Content(role="user", parts=[types.Part.from_text(text=user_prompt)])
            ],
            config=types.GenerateContentConfig(
                temperature=0.7,
                response_mime_type="text/plain"
            )
        )
        return response.text.strip()
    except Exception as e:
        print(f"Error generating question: {e}")
        return "Could you elaborate more on your previous experience?"
