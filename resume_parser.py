import os
import json
import pdfplumber
import docx
from google import genai
from google.genai import types

def extract_text_from_file(file_path):
    ext = file_path.split('.')[-1].lower()
    text = ""
    if ext == 'pdf':
        try:
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
        except Exception as e:
            print(f"Error extracting PDF: {e}")
    elif ext in ['docx', 'doc']:
        try:
            doc = docx.Document(file_path)
            for para in doc.paragraphs:
                text += para.text + "\n"
        except Exception as e:
            print(f"Error extracting DOCX: {e}")
    return text.strip()

def parse_resume_to_profile(raw_text, target_role):
    """
    Uses Gemini to synthesize the raw text into a structured JSON Candidate Profile.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Error: No GEMINI_API_KEY found.")
        return None
        
    client = genai.Client(api_key=api_key)
    model = "gemini-flash-lite-latest"
    
    prompt = f"""
    You are an expert technical recruiter and resume analyzer.
    Extract the candidate's profile from the following resume text.
    Target Role: {target_role}

    Return ONLY a valid JSON object matching exactly this structure:
    {{
      "role": "{target_role}",
      "skills": ["skill1", "skill2", ...],
      "experience": "Brief summary of years of experience",
      "projects": ["Project 1 name/desc", "Project 2 name/desc"],
      "strengths": ["strength1", "strength2"]
    }}

    Resume Text:
    {raw_text}
    """
    
    try:
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2
            )
        )
        return json.loads(response.text)
    except Exception as e:
        print(f"Error calling Gemini for resume parsing: {e}")
        return None
