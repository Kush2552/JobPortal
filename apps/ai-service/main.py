import re
from pathlib import Path
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="JobPortal Free AI Service")

COMMON_SKILLS = {
    "python", "javascript", "typescript", "react", "next.js", "nextjs", "node.js",
    "nestjs", "express", "postgresql", "mysql", "mongodb", "prisma", "docker",
    "aws", "git", "html", "css", "tailwind", "java", "c++", "sql", "rest api",
    "graphql", "redis", "linux", "fastapi", "django", "flask", "machine learning"
}

class ParseRequest(BaseModel):
    file_path: str

class MatchRequest(BaseModel):
    resume_text: str
    candidate_skills: list[str]
    job_title: str
    job_description: str
    job_skills: list[str]

@app.get("/health")
def health():
    return {"status": "ok", "engine": "local-tfidf-pypdf"}

@app.post("/parse-resume")
def parse_resume(req: ParseRequest):
    path = Path(req.file_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Resume file not found")

    text = ""
    if path.suffix.lower() == ".pdf":
        reader = PdfReader(str(path))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        text = path.read_text(errors="ignore")

    clean_text = re.sub(r"\s+", " ", text).strip()
    lower_text = clean_text.lower()

    extracted_skills = sorted([
        skill for skill in COMMON_SKILLS
        if re.search(rf"\b{re.escape(skill)}\b", lower_text)
    ])

    return {
        "parsed_text": clean_text[:10000],
        "extracted_skills": extracted_skills,
    }

@app.post("/match-score")
def compute_match_score(req: MatchRequest):
    candidate_profile_text = f"{' '.join(req.candidate_skills)} {req.resume_text}".strip()
    job_full_text = f"{req.job_title} {' '.join(req.job_skills)} {req.job_description}".strip()

    if not candidate_profile_text or not job_full_text:
        return {"score": 0.0, "matched_skills": [], "missing_skills": req.job_skills}

    # 1. Explicit skill overlap (Does candidate have what the job asks for?)
    cand_set = {s.lower().strip() for s in req.candidate_skills}
    lower_resume = req.resume_text.lower()
    for s in COMMON_SKILLS:
        if re.search(rf"\b{re.escape(s)}\b", lower_resume):
            cand_set.add(s)

    job_set = {s.lower().strip() for s in req.job_skills if s.strip()}
    matched = [s for s in req.job_skills if s.lower().strip() in cand_set]
    missing = [s for s in req.job_skills if s.lower().strip() not in cand_set]

    skill_ratio = (len(matched) / len(job_set)) if job_set else 0.0

    # 2. Job-to-Candidate keyword coverage (not penalized by long resumes)
    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf = vectorizer.fit_transform([job_full_text, candidate_profile_text])
    raw_sim = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
    # Normalize cosine similarity to a realistic 0.0 - 1.0 scale
    normalized_sim = min(raw_sim * 2.2, 1.0)

    if job_set:
        # 75% required skills match + 25% description/title context match
        final_score = round(((skill_ratio * 0.75) + (normalized_sim * 0.25)) * 100, 1)
    else:
        final_score = round(normalized_sim * 100, 1)

    return {
        "score": min(final_score, 100.0),
        "matched_skills": matched,
        "missing_skills": missing,
    }
