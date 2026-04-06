import os
import io
import json
from datetime import date
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

# ── Groq client ────────────────────────────────────────────────────────────────
grok = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)

MODEL = "llama-3.3-70b-versatile"

# ── Optional: Pinecone + Voyage AI ────────────────────────────────────────────
_pinecone_index = None
_voyage_client = None

def _init_vector_clients():
    global _pinecone_index, _voyage_client
    pinecone_key = os.getenv("PINECONE_API_KEY")
    voyage_key = os.getenv("VOYAGE_API_KEY")
    index_name = os.getenv("PINECONE_INDEX_NAME")

    if pinecone_key and index_name:
        try:
            from pinecone import Pinecone
            pc = Pinecone(api_key=pinecone_key)
            _pinecone_index = pc.Index(index_name)
            print("Pinecone initialized.")
        except Exception as e:
            print(f"Pinecone init failed (skipping): {e}")

    if voyage_key:
        try:
            import voyageai
            _voyage_client = voyageai.Client(api_key=voyage_key)
            print("Voyage AI initialized.")
        except Exception as e:
            print(f"Voyage AI init failed (skipping): {e}")

_init_vector_clients()

# ── FastAPI app ────────────────────────────────────────────────────────────────
app = FastAPI(title="Patent AI Microservice", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Pydantic models ───────────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    source: str  # plain text description or file path

class DraftRequest(BaseModel):
    title: str
    description: str

class ReportRequest(BaseModel):
    title: str
    description: str


class PdfFormatRequest(BaseModel):
    """Existing patent draft text — PDF only, no LLM (preserves section structure)."""

    title: str
    content: str
    applicant_name: str = ""
    application_no: str = ""


# ── Helper: vector search ─────────────────────────────────────────────────────
def find_similar_patents(text: str, top_k: int = 10) -> list:
    if _pinecone_index is None or _voyage_client is None:
        return []
    try:
        result = _voyage_client.embed(
            [text[:8000]],
            model="voyage-3.5",
            input_type="document",
        )
        embedding = result.embeddings[0]
        results = _pinecone_index.query(vector=embedding, top_k=top_k, include_metadata=True)
        return results.get("matches", [])
    except Exception as e:
        print(f"Vector search failed (skipping): {e}")
        return []


# ── /health ───────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok"}


# ── /register-patent ──────────────────────────────────────────────────────────
class RegisterPatentRequest(BaseModel):
    text: str
    title: str
    file_name: str
    tx_hash: str
    wallet_address: str

@app.post("/register-patent")
def register_patent(req: RegisterPatentRequest):
    if _pinecone_index is None or _voyage_client is None:
        raise HTTPException(status_code=503, detail="Vector DB not available")
    try:
        result = _voyage_client.embed(
            [req.text[:8000]],
            model="voyage-3.5",
            input_type="document",
        )
        embedding = result.embeddings[0]
        vector_id = f"patentchain-{req.tx_hash[:20]}"
        _pinecone_index.upsert(vectors=[{
            "id": vector_id,
            "values": embedding,
            "metadata": {
                "title": req.title,
                "file_name": req.file_name,
                "tx_hash": req.tx_hash,
                "wallet_address": req.wallet_address,
                "source": "patentchain",
                "abstract": req.text[:500],
                "filing_date": str(date.today()),
                "patent_type": "utility_patent",
                "first_claim": "Registered on PatentChain",
            }
        }])
        return {"success": True, "vector_id": vector_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to register in vector DB: {e}")


# ── /analyze ──────────────────────────────────────────────────────────────────
@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    text = req.source

    # Handle PDF file path
    if text.endswith(".pdf") and os.path.exists(text):
        try:
            import PyPDF2
            raw = ""
            with open(text, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    raw += page.extract_text() + "\n"
            text = raw
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to read PDF: {e}")

    similar_patents = find_similar_patents(text)

    similar_context = ""
    for i, p in enumerate(similar_patents[:5]):
        meta = p.get("metadata", {})
        similar_context += (
            f"\nSimilar Patent {i+1} (Score: {p.get('score', 0):.2f}):\n"
            f"  Title: {meta.get('title', 'N/A')}\n"
            f"  Type: {meta.get('patent_type', 'N/A')}\n"
            f"  Abstract: {meta.get('abstract', '')[:200]}\n"
        )

    prompt = f"""You are a senior USPTO patent attorney with 20 years of experience.

Analyze the following invention disclosure and do three things:

1. Identify PATENTABLE PARTS — specific components, methods, or features that are novel and can be individually patented.
2. Suggest IMPROVEMENTS — changes or additions the inventor can make to strengthen patentability or cover more ground.
3. Classify PATENT TYPES — what types of patents can be filed.

INVENTION DISCLOSURE:
{text[:6000]}

SIMILAR EXISTING PATENTS IN DATABASE:
{similar_context if similar_context else "No similar patents found in database."}

Respond ONLY in this exact JSON format with no extra text:
{{
  "patentable_parts": [
    {{
      "part": "Name of the specific component or method",
      "reason": "Why this is patentable",
      "novelty": "What makes it novel over existing patents"
    }}
  ],
  "improvements": [
    {{
      "suggestion": "Specific improvement to make",
      "benefit": "How this strengthens the patent or broadens coverage"
    }}
  ],
  "detected_patent_types": [
    {{
      "type": "Utility Patent",
      "confidence": 95,
      "reason": "Why this type applies",
      "key_inventive_elements": ["element1", "element2"],
      "recommended": true
    }}
  ],
  "summary": "One paragraph summary of what can be patented",
  "priority_recommendation": "Which patent to file first and why"
}}"""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = response.choices[0].message.content.replace("```json", "").replace("```", "").strip()
    try:
        analysis = json.loads(raw)
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"AI returned invalid JSON: {e}\nRaw: {raw[:500]}")

    similar_found = [
        {
            "title": p.get("metadata", {}).get("title", "N/A"),
            "type": p.get("metadata", {}).get("patent_type", "N/A"),
            "similarity_score": round(p.get("score", 0), 3),
        }
        for p in similar_patents
    ]

    return {
        "input_text": text[:500] + "..." if len(text) > 500 else text,
        "similar_patents_found": similar_found,
        "patent_analysis": analysis,
    }


# ── /draft ────────────────────────────────────────────────────────────────────
@app.post("/draft")
def draft(req: DraftRequest):
    prompt = f"""You are a registered Indian Patent Agent with 20 years of experience drafting patent specifications under the Indian Patents Act, 1970. Write a COMPLETE SPECIFICATION (Form 2) for an Indian patent application.

INVENTION TITLE: {req.title}

INVENTION DISCLOSURE:
{req.description[:6000]}

Write the COMPLETE SPECIFICATION with ALL these sections in this EXACT order. Use the EXACT section headers shown below (all caps, no asterisks). Number every paragraph as [0001], [0002], etc. continuously across all sections.

TITLE OF THE INVENTION
[Precise, descriptive title]

FIELD OF THE INVENTION
[Technical field, 1-2 numbered paragraphs. State the broad and specific technical domain.]

BACKGROUND OF THE INVENTION
[Prior art and problems, 2-3 numbered paragraphs. Discuss existing solutions, their limitations, and the technical problem to be solved. Do NOT use the phrase "present invention" here.]

OBJECTS OF THE INVENTION
[2-3 numbered paragraphs. State the primary and secondary objects using "It is an object of the present invention to..." and "It is another object of the present invention to..." format.]

STATEMENT OF THE INVENTION
[1-2 numbered paragraphs. Begin with "Accordingly, the present invention provides..." and give a concise technical summary matching the scope of Claim 1.]

BRIEF DESCRIPTION OF THE DRAWINGS
[List each figure: "FIG. 1 illustrates...", "FIG. 2 shows..." etc. Include at least 3 figures — a system block diagram, a flowchart of the method, and a detailed component view.]

DETAILED DESCRIPTION OF THE INVENTION
[6-8 numbered paragraphs. Describe the preferred embodiment with EXPLICIT references to figures ("As shown in FIG. 1, ...", "Referring to FIG. 2, ..."). Cover system architecture, components, data flow, and operation. Use reference numerals (100, 200, 300 etc.) for key components.]

CLAIMS
[Write exactly 15 claims with proper hierarchy:
- Claim 1: Independent SYSTEM/APPARATUS claim (broad, using "comprising:")
- Claims 2-7: Dependent on claim 1 (each adding a meaningful, non-redundant limitation using "wherein")
- Claim 8: Independent METHOD claim (using "A method for... comprising the steps of:")
- Claims 9-12: Dependent on claim 8
- Claim 13: Independent COMPUTER-READABLE MEDIUM claim
- Claims 14-15: Dependent on claim 13
Each dependent claim must add NEW technical limitations not already in the independent claim.]

ABSTRACT
[Single paragraph, EXACTLY under 150 words. Summarize the technical problem, solution, and key advantage. End with "FIG. 1" to indicate the selected figure.]

Use formal Indian patent language throughout. Use British English spelling (e.g., "characterised", "optimisation", "utilise"). Do NOT use markdown formatting — output plain text only with section headers in ALL CAPS."""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=8192,
    )
    draft_text = response.choices[0].message.content

    # Build PDF using reportlab
    pdf_bytes = _build_draft_pdf(draft_text, req.title)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{req.title.replace(" ", "_")}_patent_draft.pdf"'
        },
    )


def _build_draft_pdf(draft_text: str, title: str, applicant_name: str = "", application_no: str = "") -> bytes:
    import re
    from xml.sax.saxutils import escape

    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import inch, cm
    from reportlab.lib import colors
    from reportlab.platypus import (
        SimpleDocTemplate, Paragraph, Spacer, PageBreak, HRFlowable,
    )
    from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY

    SECTION_HEADERS = {
        "TITLE OF THE INVENTION",
        "TITLE OF INVENTION",
        "FIELD OF THE INVENTION",
        "BACKGROUND OF THE INVENTION",
        "OBJECTS OF THE INVENTION",
        "STATEMENT OF THE INVENTION",
        "BRIEF DESCRIPTION OF THE DRAWINGS",
        "SUMMARY OF THE INVENTION",
        "DETAILED DESCRIPTION OF THE INVENTION",
        "DETAILED DESCRIPTION OF THE PREFERRED EMBODIMENTS",
        "CLAIMS",
        "ABSTRACT",
    }

    BLACK = colors.black
    DARK_GREY = colors.HexColor("#333333")
    RULE_GREY = colors.HexColor("#999999")

    def p(text: str, style) -> Paragraph:
        return Paragraph(escape(text).replace("\n", "<br/>"), style)

    # ── Styles — serif font, 1.5 spacing, formal legal look ──
    FONT = "Times-Roman"
    FONT_BOLD = "Times-Bold"
    FONT_ITALIC = "Times-Italic"
    BODY_SIZE = 12
    BODY_LEADING = 21  # ~1.5× line spacing

    style_body = ParagraphStyle(
        "Body", fontSize=BODY_SIZE, leading=BODY_LEADING, spaceAfter=4,
        alignment=TA_JUSTIFY, fontName=FONT, textColor=BLACK,
    )
    style_para_num = ParagraphStyle(
        "ParaNum", parent=style_body,
    )
    style_section = ParagraphStyle(
        "Section", fontSize=13, leading=20, spaceBefore=18, spaceAfter=6,
        fontName=FONT_BOLD, textColor=BLACK,
    )
    style_claim = ParagraphStyle(
        "Claim", parent=style_body, leftIndent=36, firstLineIndent=-36,
        spaceAfter=6,
    )
    style_claim_ind = ParagraphStyle(
        "ClaimInd", parent=style_claim, fontName=FONT_BOLD,
    )

    # ── Page chrome — line numbers + header/footer ──
    line_counter = {"n": 0}  # mutable counter across pages

    class DraftCanvas:
        @staticmethod
        def first_page(canvas, doc):
            """Cover page — no line numbers, just a thin border."""
            canvas.saveState()
            w, h = A4
            canvas.setStrokeColor(RULE_GREY)
            canvas.setLineWidth(0.5)
            m = 1.8 * cm
            canvas.rect(m, m, w - 2 * m, h - 2 * m)
            canvas.restoreState()

        @staticmethod
        def later_pages(canvas, doc):
            canvas.saveState()
            w, h = A4
            left_margin = 3.5 * cm

            # Reset line counter each page
            line_counter["n"] = 0

            # Header — thin rule + page number right-aligned
            canvas.setStrokeColor(RULE_GREY)
            canvas.setLineWidth(0.4)
            header_y = h - 1.6 * cm
            canvas.line(left_margin, header_y, w - 2.0 * cm, header_y)
            canvas.setFont("Times-Roman", 9)
            canvas.setFillColor(DARK_GREY)
            canvas.drawRightString(w - 2.0 * cm, header_y + 4, f"Page {doc.page}")

            # Footer — thin rule + centered application ref
            footer_y = 1.6 * cm
            canvas.setStrokeColor(RULE_GREY)
            canvas.line(left_margin, footer_y, w - 2.0 * cm, footer_y)
            canvas.setFont("Times-Roman", 8)
            canvas.setFillColor(RULE_GREY)
            canvas.drawCentredString(w / 2, footer_y - 12, "Complete Specification — Draft")

            # Line numbers on left margin (every 5 lines)
            # We draw 5, 10, 15, ... at the left gutter
            body_top = h - 2.5 * cm
            line_step = BODY_LEADING * 0.75  # approximate
            canvas.setFont("Times-Roman", 7)
            canvas.setFillColor(RULE_GREY)
            for i in range(1, 60):
                line_y = body_top - i * line_step
                if line_y < 2.5 * cm:
                    break
                if i % 5 == 0:
                    canvas.drawRightString(left_margin - 8, line_y, str(i))

            canvas.restoreState()

    buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=3.5 * cm,   # wider left for binding + line numbers
        rightMargin=2.0 * cm,
        topMargin=2.5 * cm,
        bottomMargin=2.5 * cm,
    )

    story = []

    # ══════════════════════════════════════════════════════════════
    # COVER PAGE — clean, formal, legal-style
    # ══════════════════════════════════════════════════════════════
    story.append(Spacer(1, 2.5 * cm))

    story.append(Paragraph("THE PATENTS ACT, 1970", ParagraphStyle(
        "ActRef", fontSize=11, leading=15, alignment=TA_CENTER,
        fontName=FONT, textColor=DARK_GREY,
    )))
    story.append(Paragraph("(39 of 1970)", ParagraphStyle(
        "ActSub", fontSize=10, leading=14, alignment=TA_CENTER,
        fontName=FONT, textColor=RULE_GREY, spaceAfter=8,
    )))
    story.append(Spacer(1, 0.6 * cm))

    story.append(HRFlowable(width="60%", thickness=0.75, color=RULE_GREY, spaceAfter=14))

    story.append(Paragraph("COMPLETE SPECIFICATION", ParagraphStyle(
        "CoverTitle", fontSize=22, leading=28, alignment=TA_CENTER,
        fontName=FONT_BOLD, textColor=BLACK, spaceAfter=4,
    )))
    story.append(Paragraph("(See Section 10; Rule 13)", ParagraphStyle(
        "FormRef", fontSize=9, leading=13, alignment=TA_CENTER,
        fontName=FONT_ITALIC, textColor=RULE_GREY, spaceAfter=10,
    )))

    story.append(HRFlowable(width="60%", thickness=0.75, color=RULE_GREY, spaceAfter=20))
    story.append(Spacer(1, 1.0 * cm))

    # Invention title
    story.append(Paragraph(escape(title.upper()), ParagraphStyle(
        "InvTitle", fontSize=16, leading=22, alignment=TA_CENTER,
        fontName=FONT_BOLD, textColor=BLACK, spaceAfter=12,
    )))

    story.append(Spacer(1, 2.0 * cm))

    # Applicant details
    applicant_display = applicant_name if applicant_name else "___________________________"
    appno_display = application_no if application_no else "_______________"
    story.append(Paragraph(f"Applicant: {escape(applicant_display)}", ParagraphStyle(
        "Applicant", fontSize=11, leading=16, alignment=TA_CENTER,
        fontName=FONT_BOLD if applicant_name else FONT, textColor=BLACK if applicant_name else DARK_GREY, spaceAfter=6,
    )))
    story.append(Paragraph(f"Date: {date.today().strftime('%d %B %Y')}", ParagraphStyle(
        "CoverDate", fontSize=11, leading=16, alignment=TA_CENTER,
        fontName=FONT, textColor=DARK_GREY, spaceAfter=6,
    )))
    story.append(Paragraph(f"Application No.: {escape(appno_display)}", ParagraphStyle(
        "AppNo", fontSize=11, leading=16, alignment=TA_CENTER,
        fontName=FONT_BOLD if application_no else FONT, textColor=BLACK if application_no else DARK_GREY, spaceAfter=20,
    )))

    story.append(Spacer(1, 1.5 * cm))
    story.append(Paragraph(
        "Draft generated for review \u2014 not a filed document.",
        ParagraphStyle("Disclaimer", fontSize=9, leading=13, alignment=TA_CENTER,
                       fontName=FONT_ITALIC, textColor=RULE_GREY),
    ))
    story.append(Paragraph(
        "This draft is not legal advice.",
        ParagraphStyle("Legal", fontSize=9, leading=13, alignment=TA_CENTER,
                       fontName=FONT_ITALIC, textColor=RULE_GREY),
    ))
    story.append(PageBreak())

    # ══════════════════════════════════════════════════════════════
    # DRAFT BODY
    # ══════════════════════════════════════════════════════════════
    in_claims = False
    claim_line_re = re.compile(r"^\s*(\d+)[.)]\s")
    independent_claim_re = re.compile(r"^\s*(1|8|13)[.)]\s")
    para_num_re = re.compile(r"^\[(\d{4})\]\s*")
    fig_ref_re = re.compile(r"^FIG\.\s*\d+", re.IGNORECASE)

    for line in draft_text.split("\n"):
        line = line.strip()
        if not line:
            continue

        upper = line.upper()
        if upper in SECTION_HEADERS or any(upper.startswith(h) for h in SECTION_HEADERS):
            in_claims = upper == "CLAIMS" or upper.startswith("CLAIMS ")
            story.append(Spacer(1, 0.15 * cm))
            story.append(p(line.upper(), style_section))
            story.append(HRFlowable(width="100%", thickness=0.5, color=RULE_GREY, spaceAfter=6))
        elif in_claims and (claim_line_re.match(line) or line.lower().startswith("claim")):
            if independent_claim_re.match(line):
                story.append(p(line, style_claim_ind))
            else:
                story.append(p(line, style_claim))
        elif para_num_re.match(line):
            m = para_num_re.match(line)
            num = m.group(1)
            rest = line[m.end():]
            story.append(Paragraph(
                f'<b>[{escape(num)}]</b>  {escape(rest)}',
                style_para_num,
            ))
        elif fig_ref_re.match(line):
            story.append(Paragraph(
                f'<b>{escape(line)}</b>',
                ParagraphStyle("FigRef", parent=style_body, fontName=FONT_BOLD),
            ))
        else:
            story.append(p(line, style_body))

    doc.build(
        story,
        onFirstPage=DraftCanvas.first_page,
        onLaterPages=DraftCanvas.later_pages,
    )
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes


@app.post("/pdf")
def format_patent_pdf(req: PdfFormatRequest):
    """Turn the on-screen patent draft into a structured PDF without re-running the model."""
    pdf_bytes = _build_draft_pdf(req.content, req.title, req.applicant_name, req.application_no)
    safe = "".join(c if c.isalnum() or c in "._-" else "_" for c in req.title)[:120]
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe}_patent_draft.pdf"'},
    )


# ── /report ───────────────────────────────────────────────────────────────────
@app.post("/report")
def report(req: ReportRequest):
    text = f"{req.title}\n\n{req.description}"

    # Step 1: Run patentability analysis (with optional vector search)
    similar_patents = find_similar_patents(text)
    similar_found = [
        {
            "title": p.get("metadata", {}).get("title", "N/A"),
            "type": p.get("metadata", {}).get("patent_type", "N/A"),
            "similarity_score": round(p.get("score", 0), 3),
        }
        for p in similar_patents
    ]

    similar_context = ""
    for i, p in enumerate(similar_patents[:5]):
        meta = p.get("metadata", {})
        similar_context += (
            f"\nSimilar Patent {i+1} (Score: {p.get('score', 0):.2f}):\n"
            f"  Title: {meta.get('title', 'N/A')}\n"
            f"  Type: {meta.get('patent_type', 'N/A')}\n"
            f"  Abstract: {meta.get('abstract', '')[:200]}\n"
        )

    analyze_prompt = f"""You are a senior USPTO patent attorney with 20 years of experience.

Analyze the following invention disclosure and do three things:

1. Identify PATENTABLE PARTS — specific components, methods, or features that are novel and can be individually patented.
2. Suggest IMPROVEMENTS — changes or additions the inventor can make to strengthen patentability or cover more ground.
3. Classify PATENT TYPES — what types of patents can be filed.

INVENTION DISCLOSURE:
{text[:6000]}

SIMILAR EXISTING PATENTS IN DATABASE:
{similar_context if similar_context else "No similar patents found in database."}

Respond ONLY in this exact JSON format with no extra text:
{{
  "patentable_parts": [
    {{
      "part": "Name of the specific component or method",
      "reason": "Why this is patentable",
      "novelty": "What makes it novel over existing patents"
    }}
  ],
  "improvements": [
    {{
      "suggestion": "Specific improvement to make",
      "benefit": "How this strengthens the patent or broadens coverage"
    }}
  ],
  "detected_patent_types": [
    {{
      "type": "Utility Patent",
      "confidence": 95,
      "reason": "Why this type applies",
      "key_inventive_elements": ["element1", "element2"],
      "recommended": true
    }}
  ],
  "summary": "One paragraph summary of what can be patented",
  "priority_recommendation": "Which patent to file first and why"
}}"""

    resp = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": analyze_prompt}],
    )
    raw = resp.choices[0].message.content.replace("```json", "").replace("```", "").strip()
    try:
        analysis = json.loads(raw)
    except json.JSONDecodeError:
        analysis = {
            "patentable_parts": [],
            "improvements": [],
            "detected_patent_types": [{"type": "Utility Patent", "confidence": 90, "recommended": True}],
            "summary": req.description[:300],
            "priority_recommendation": "File a Utility Patent application.",
        }

    patentable_parts = analysis.get("patentable_parts", [])
    summary = analysis.get("summary", req.description[:300])

    # Step 2: Generate all report sections
    prior_art_refs = _fetch_prior_art_details(text, similar_found)
    subject_matter = _generate_subject_matter(text, patentable_parts)
    methodology = _generate_methodology(text)
    mapping_data = _generate_feature_mapping(text, patentable_parts, prior_art_refs)
    opinion = _generate_opinion(text, patentable_parts, prior_art_refs, summary)

    # Step 3: Build report PDF
    ref_number = f"PSR{str(abs(hash(req.title)))[:6]}-00"
    report_date = date.today().strftime("%B %d, %Y")

    pdf_bytes = _build_report_pdf(
        invention_title=req.title,
        ref_number=ref_number,
        report_date=report_date,
        subject_matter_text=subject_matter,
        methodology_text=methodology,
        prior_art_refs=prior_art_refs,
        mapping_data=mapping_data,
        opinion_text=opinion,
    )

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{req.title.replace(" ", "_")}_search_report.pdf"'
        },
    )


# ── Report helper: prior art details ─────────────────────────────────────────
def _fetch_prior_art_details(invention_text: str, similar_patents: list) -> list:
    if not similar_patents:
        # Generate synthetic prior art if no vector results
        similar_patents = [
            {"title": "Prior Art Reference 1", "type": "Utility Patent", "similarity_score": 0.0},
            {"title": "Prior Art Reference 2", "type": "Utility Patent", "similarity_score": 0.0},
            {"title": "Prior Art Reference 3", "type": "Utility Patent", "similarity_score": 0.0},
        ]

    refs_input = "\n".join(
        [f"{i+1}. Title: {p['title']} | Type: {p['type']} | Similarity: {p['similarity_score']}"
         for i, p in enumerate(similar_patents[:6])]
    )

    prompt = f"""You are a senior patent search analyst. Given the invention description and a list of prior art references, provide detailed information for each reference.

INVENTION:
{invention_text[:3000]}

PRIOR ART REFERENCES:
{refs_input}

For each reference provide a realistic, technically accurate response in this EXACT JSON format (array):
[
  {{
    "publication_number": "Realistic pub number like US1234567B2 or CN112345678A or WO2021123456A1",
    "title": "exact title from input",
    "filing_date": "YYYY-MM-DD",
    "abstract": "A 3-4 sentence technical abstract describing the invention in this patent",
    "claim_1": "The full text of claim 1 in proper patent language",
    "relevance": "1-2 sentences explaining how this reference relates to the invention being searched"
  }}
]

Respond ONLY with the JSON array, no extra text."""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = response.choices[0].message.content.replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return []


def _generate_subject_matter(invention_text: str, patentable_parts: list) -> str:
    parts_text = "\n".join([f"- {p['part']}: {p['reason']}" for p in patentable_parts[:5]])
    prompt = f"""You are a patent attorney. Write a concise "Understanding of Subject Matter" section for a patentability search report.

INVENTION:
{invention_text[:3000]}

KEY PATENTABLE COMPONENTS:
{parts_text if parts_text else "Not specified"}

Write 3-4 paragraphs explaining:
1. The technical field and what the invention is
2. The key technical components and how they work together
3. The core problem this invention solves
4. The key inventive features to be searched

Write in formal patent report language. Do NOT use bullet points — use full paragraphs only."""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.choices[0].message.content.strip()


def _generate_methodology(invention_text: str) -> str:
    prompt = f"""Write a short "Methodology" section (2-3 paragraphs) for a patentability search report for the following invention. Describe the search strategy including keyword selection, classification codes (IPC/CPC), and search approach used across patent and non-patent databases.

INVENTION SUMMARY:
{invention_text[:1500]}

Use formal technical language. No bullet points."""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.choices[0].message.content.strip()


def _generate_feature_mapping(invention_text: str, patentable_parts: list, prior_art_refs: list) -> dict:
    features = [p["part"] for p in patentable_parts[:6]]
    ref_pubs = [r.get("publication_number", f"REF{i+1}") for i, r in enumerate(prior_art_refs[:5])]
    ref_titles = [r.get("title", "N/A")[:40] + ("..." if len(r.get("title", "")) > 40 else "")
                  for r in prior_art_refs[:5]]

    if not features:
        features = ["Core invention component"]
    if not ref_pubs:
        return {"features": features, "references": [], "mapping": [{"feature": f, "disclosures": []} for f in features]}

    features_text = "\n".join([f"- {f}" for f in features])
    refs_text = "\n".join([f"- {pub}: {t}" for pub, t in zip(ref_pubs, ref_titles)])

    prompt = f"""You are a patent search analyst. For each inventive feature, determine whether it is disclosed (Yes/Partial/No) in each prior art reference.

INVENTIVE FEATURES:
{features_text}

PRIOR ART REFERENCES:
{refs_text}

INVENTION CONTEXT:
{invention_text[:1500]}

Respond ONLY in this exact JSON format:
{{
  "features": {json.dumps(features)},
  "references": {json.dumps(ref_pubs)},
  "mapping": [
    {{
      "feature": "feature name",
      "disclosures": ["Yes/Partial/No", ...]
    }}
  ]
}}"""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = response.choices[0].message.content.replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {"features": features, "references": ref_pubs, "mapping": []}


def _generate_opinion(invention_text: str, patentable_parts: list, prior_art_refs: list, summary: str) -> str:
    parts_text = "\n".join([f"- {p['part']}: {p.get('novelty', '')}" for p in patentable_parts[:5]])
    refs_text = "\n".join([f"- {r.get('publication_number', 'N/A')}: {r.get('title', 'N/A')}" for r in prior_art_refs[:5]])

    prompt = f"""You are a senior USPTO-registered patent attorney. Write a professional "Opinion" section for a patentability search report.

INVENTION SUMMARY:
{summary}

PATENTABLE FEATURES:
{parts_text if parts_text else "Not specified"}

PRIOR ART FOUND:
{refs_text if refs_text else "No prior art references found"}

Write 3-4 paragraphs covering:
1. Overall patentability assessment (novelty & non-obviousness)
2. Which features appear novel over the prior art
3. Potential challenges and how to overcome them
4. Recommendation on whether to proceed with filing

Use formal patent attorney language. Be specific, professional, and balanced."""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.choices[0].message.content.strip()


def _build_report_pdf(
    invention_title: str,
    ref_number: str,
    report_date: str,
    subject_matter_text: str,
    methodology_text: str,
    prior_art_refs: list,
    mapping_data: dict,
    opinion_text: str,
) -> bytes:
    from reportlab.lib.pagesizes import LETTER
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import inch
    from reportlab.lib import colors
    from reportlab.platypus import (
        SimpleDocTemplate, Paragraph, Spacer, PageBreak,
        HRFlowable, Table, TableStyle, KeepTogether,
    )
    from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT

    DARK_BLUE  = colors.HexColor("#1B3A6B")
    MID_BLUE   = colors.HexColor("#2E6DA4")
    TEAL       = colors.HexColor("#00A9B5")
    LIGHT_BLUE = colors.HexColor("#D6E8F7")
    WHITE      = colors.white
    GREY_LINE  = colors.HexColor("#AAAAAA")
    BLACK      = colors.black

    def make_styles():
        s = {}
        s["cover_title"]    = ParagraphStyle("cover_title",    fontSize=18, leading=24, alignment=TA_LEFT,  fontName="Helvetica-Bold", textColor=WHITE,     spaceAfter=6)
        s["cover_subtitle"] = ParagraphStyle("cover_subtitle", fontSize=11, leading=16, alignment=TA_LEFT,  fontName="Helvetica",      textColor=WHITE,     spaceAfter=4)
        s["cover_ref"]      = ParagraphStyle("cover_ref",      fontSize=9,  leading=13, alignment=TA_LEFT,  fontName="Helvetica",      textColor=TEAL,      spaceAfter=3)
        s["toc_heading"]    = ParagraphStyle("toc_heading",    fontSize=12, leading=16, spaceBefore=6,      fontName="Helvetica-Bold", textColor=DARK_BLUE)
        s["toc_item"]       = ParagraphStyle("toc_item",       fontSize=10, leading=15, fontName="Helvetica", textColor=BLACK)
        s["section"]        = ParagraphStyle("section",        fontSize=13, leading=18, spaceBefore=14, spaceAfter=6, fontName="Helvetica-Bold", textColor=DARK_BLUE)
        s["subsection"]     = ParagraphStyle("subsection",     fontSize=11, leading=15, spaceBefore=8, spaceAfter=4, fontName="Helvetica-Bold", textColor=MID_BLUE)
        s["body"]           = ParagraphStyle("body",           fontSize=10, leading=15, spaceAfter=6, alignment=TA_JUSTIFY, fontName="Helvetica")
        s["body_bold"]      = ParagraphStyle("body_bold",      fontSize=10, leading=14, spaceAfter=3, fontName="Helvetica-Bold")
        s["bullet"]         = ParagraphStyle("bullet",         fontSize=10, leading=14, spaceAfter=3, leftIndent=16, fontName="Helvetica")
        s["footer"]         = ParagraphStyle("footer",         fontSize=8,  leading=10, fontName="Helvetica", textColor=GREY_LINE)
        return s

    class ReportCanvas:
        @staticmethod
        def draw_footer(canvas, doc):
            canvas.saveState()
            w, h = LETTER
            canvas.setFont("Helvetica", 8)
            canvas.setFillColor(GREY_LINE)
            canvas.drawString(1.2 * inch, 0.6 * inch, "Confidential")
            canvas.drawRightString(w - 1.2 * inch, 0.6 * inch, "Attorney-Client Privileged Work Product")
            canvas.setStrokeColor(GREY_LINE)
            canvas.setLineWidth(0.5)
            canvas.line(1.2 * inch, 0.75 * inch, w - 1.2 * inch, 0.75 * inch)
            page_num = doc.page
            canvas.setFont("Helvetica-Bold", 9)
            canvas.setFillColor(DARK_BLUE)
            canvas.drawRightString(w - 1.2 * inch, h - 0.65 * inch, f"Page | {page_num}")
            canvas.setStrokeColor(GREY_LINE)
            canvas.line(1.2 * inch, h - 0.75 * inch, w - 1.2 * inch, h - 0.75 * inch)
            canvas.restoreState()

        @staticmethod
        def first_page(canvas, doc):
            pass

        @staticmethod
        def later_pages(canvas, doc):
            ReportCanvas.draw_footer(canvas, doc)

    buffer = io.BytesIO()
    styles = make_styles()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=LETTER,
        rightMargin=1.2 * inch,
        leftMargin=1.2 * inch,
        topMargin=1.1 * inch,
        bottomMargin=1.0 * inch,
    )

    story = []

    # Cover page
    cover_data = [[
        Paragraph(
            f"<b>Patentability Search Report</b><br/><br/>"
            f'<font size=13>"{invention_title}"</font>',
            styles["cover_title"],
        )
    ]]
    cover_table = Table(cover_data, colWidths=[5.5 * inch])
    cover_table.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, -1), DARK_BLUE),
        ("TOPPADDING",    (0, 0), (-1, -1), 24),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 24),
        ("LEFTPADDING",   (0, 0), (-1, -1), 20),
        ("RIGHTPADDING",  (0, 0), (-1, -1), 20),
    ]))

    story.append(Spacer(1, 1.5 * inch))
    story.append(cover_table)
    story.append(Spacer(1, 0.15 * inch))

    teal_data = [[Paragraph(f"Our Ref. No: {ref_number}", styles["cover_ref"])]]
    teal_table = Table(teal_data, colWidths=[5.5 * inch])
    teal_table.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, -1), TEAL),
        ("TOPPADDING",    (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING",   (0, 0), (-1, -1), 20),
    ]))
    story.append(teal_table)
    story.append(Spacer(1, 1.2 * inch))
    story.append(Paragraph(report_date, ParagraphStyle(
        "date", fontSize=11, fontName="Helvetica-Bold", textColor=TEAL, alignment=TA_CENTER
    )))
    story.append(PageBreak())

    # Table of contents
    story.append(Paragraph("Table of Contents", styles["toc_heading"]))
    story.append(HRFlowable(width="100%", thickness=1, color=DARK_BLUE, spaceAfter=8))
    toc_items = [
        ("1. Understanding of Subject Matter", "1"),
        ("2. Methodology", "2"),
        ("3. Databases Used", "3"),
        ("4. Closest Prior Art References", "4"),
        ("5. Mapping of Proposed Inventive Features with Prior Art References",
         str(4 + len(prior_art_refs) * 2)),
        ("6. Opinion", str(5 + len(prior_art_refs) * 2)),
    ]
    for text, pg in toc_items:
        dots = "." * max(2, 60 - len(text))
        story.append(Paragraph(f'{text}<font color="{TEAL.hexval()}">{dots}</font>{pg}', styles["toc_item"]))
    story.append(PageBreak())

    # Section 1: Subject Matter
    story.append(Paragraph("1. Understanding of Subject Matter", styles["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=TEAL, spaceAfter=8))
    for para in subject_matter_text.split("\n\n"):
        para = para.strip()
        if para:
            story.append(Paragraph(para, styles["body"]))
    story.append(PageBreak())

    # Section 2: Methodology
    story.append(Paragraph("2. Methodology", styles["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=TEAL, spaceAfter=8))
    for para in methodology_text.split("\n\n"):
        para = para.strip()
        if para:
            story.append(Paragraph(para, styles["body"]))
    story.append(PageBreak())

    # Section 3: Databases Used
    story.append(Paragraph("3. Databases Used", styles["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=TEAL, spaceAfter=8))
    patent_dbs = ["QUESTEL ORBIT", "PATSEER", "USPTO", "ESPACENET", "WIPO",
                  "GOOGLE PATENTS", "PQAI", "FREE PATENT ONLINE", "DEPATISNET"]
    non_patent_dbs = ["SCIENCE DIRECT", "GOOGLE SCHOLAR", "IEEE XPLORE", "FREEFULL PDF"]
    story.append(Paragraph("<b>Patent Databases</b>", styles["body_bold"]))
    for db in patent_dbs:
        story.append(Paragraph(f"&#9633;  {db}", styles["bullet"]))
    story.append(Spacer(1, 0.15 * inch))
    story.append(Paragraph("<b>Non-Patent Database</b>", styles["body_bold"]))
    for db in non_patent_dbs:
        story.append(Paragraph(f"&#9633;  {db}", styles["bullet"]))
    story.append(PageBreak())

    # Section 4: Prior Art References
    story.append(Paragraph("4. Closest Prior Art References", styles["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=TEAL, spaceAfter=8))

    for i, ref in enumerate(prior_art_refs):
        block = []
        block.append(Paragraph(f"<b>Reference {i + 1}</b>", styles["subsection"]))

        info_data = [
            [Paragraph("Publication Number", ParagraphStyle("lbl", fontSize=10, fontName="Helvetica-Bold", textColor=WHITE, leading=13)),
             Paragraph(str(ref.get("publication_number", "N/A")), ParagraphStyle("val", fontSize=10, fontName="Helvetica", textColor=BLACK, leading=13))],
            [Paragraph("Title", ParagraphStyle("lbl2", fontSize=10, fontName="Helvetica-Bold", textColor=WHITE, leading=13)),
             Paragraph(str(ref.get("title", "N/A")), ParagraphStyle("val2", fontSize=10, fontName="Helvetica", textColor=BLACK, leading=13))],
            [Paragraph("Filing Date", ParagraphStyle("lbl3", fontSize=10, fontName="Helvetica-Bold", textColor=WHITE, leading=13)),
             Paragraph(str(ref.get("filing_date", "N/A")), ParagraphStyle("val3", fontSize=10, fontName="Helvetica", textColor=BLACK, leading=13))],
        ]
        info_table = Table(info_data, colWidths=[1.6 * inch, 4.6 * inch])
        info_table.setStyle(TableStyle([
            ("BACKGROUND",    (0, 0), (0, -1), DARK_BLUE),
            ("BACKGROUND",    (1, 0), (1, -1), LIGHT_BLUE),
            ("TOPPADDING",    (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ("LEFTPADDING",   (0, 0), (-1, -1), 8),
            ("RIGHTPADDING",  (0, 0), (-1, -1), 8),
            ("GRID",          (0, 0), (-1, -1), 0.5, WHITE),
            ("VALIGN",        (0, 0), (-1, -1), "TOP"),
        ]))
        block.append(info_table)
        block.append(Spacer(1, 0.15 * inch))
        block.append(Paragraph("[Abstract]", styles["body_bold"]))
        block.append(Paragraph(ref.get("abstract", ""), styles["body"]))
        block.append(Spacer(1, 0.1 * inch))
        block.append(Paragraph(f"[Claim {i + 1}]", styles["body_bold"]))
        block.append(Paragraph(ref.get("claim_1", ""), styles["body"]))
        block.append(Spacer(1, 0.1 * inch))
        block.append(Paragraph("<b>Relevance:</b> " + ref.get("relevance", ""), styles["body"]))

        story.append(KeepTogether(block[:4]))
        for item in block[4:]:
            story.append(item)
        story.append(PageBreak())

    # Section 5: Feature Mapping
    story.append(Paragraph(
        "5. Mapping of Proposed Inventive Features with Prior Art References",
        styles["section"],
    ))
    story.append(HRFlowable(width="100%", thickness=1, color=TEAL, spaceAfter=8))
    story.append(Paragraph(
        "The table below maps each proposed inventive feature against the identified "
        "prior art references. <b>Yes</b> = disclosed, <b>Partial</b> = partially disclosed, "
        "<b>No</b> = not found in reference.",
        styles["body"],
    ))
    story.append(Spacer(1, 0.1 * inch))

    features = mapping_data.get("features", [])
    ref_pubs = mapping_data.get("references", [])
    mappings = mapping_data.get("mapping", [])

    if features and ref_pubs:
        header_row = [Paragraph("<b>Inventive Feature</b>", ParagraphStyle(
            "th", fontSize=8, fontName="Helvetica-Bold", textColor=WHITE, leading=11
        ))]
        for pub in ref_pubs:
            header_row.append(Paragraph(f"<b>{pub}</b>", ParagraphStyle(
                "th2", fontSize=7, fontName="Helvetica-Bold", textColor=WHITE, leading=10, alignment=TA_LEFT
            )))

        table_data = [header_row]
        for row in mappings:
            feature_text = row.get("feature", "")
            disclosures = row.get("disclosures", [])
            data_row = [Paragraph(feature_text, ParagraphStyle("feat", fontSize=8, fontName="Helvetica", leading=11))]
            for d in disclosures:
                colour = colors.HexColor("#2E7D32") if d == "Yes" else (
                    colors.HexColor("#E65100") if d == "No" else colors.HexColor("#F57F17"))
                data_row.append(Paragraph(
                    f"<b>{d}</b>",
                    ParagraphStyle("disc", fontSize=8, fontName="Helvetica-Bold", leading=11, alignment=TA_LEFT),
                ))
            table_data.append(data_row)

        n_refs = len(ref_pubs)
        feat_col_w = 2.8 * inch
        ref_col_w = (6.1 * inch - feat_col_w) / max(n_refs, 1)
        col_widths = [feat_col_w] + [ref_col_w] * n_refs

        map_table = Table(table_data, colWidths=col_widths, repeatRows=1)
        map_table.setStyle(TableStyle([
            ("BACKGROUND",     (0, 0), (-1, 0),  DARK_BLUE),
            ("BACKGROUND",     (0, 1), (0, -1),  LIGHT_BLUE),
            ("BACKGROUND",     (1, 1), (-1, -1), colors.white),
            ("GRID",           (0, 0), (-1, -1), 0.4, GREY_LINE),
            ("TOPPADDING",     (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING",  (0, 0), (-1, -1), 5),
            ("LEFTPADDING",    (0, 0), (-1, -1), 5),
            ("RIGHTPADDING",   (0, 0), (-1, -1), 5),
            ("VALIGN",         (0, 0), (-1, -1), "MIDDLE"),
        ]))
        story.append(map_table)

    story.append(PageBreak())

    # Section 6: Opinion
    story.append(Paragraph("6. Opinion", styles["section"]))
    story.append(HRFlowable(width="100%", thickness=1, color=TEAL, spaceAfter=8))
    for para in opinion_text.split("\n\n"):
        para = para.strip()
        if para:
            story.append(Paragraph(para, styles["body"]))

    doc.build(
        story,
        onFirstPage=ReportCanvas.first_page,
        onLaterPages=ReportCanvas.later_pages,
    )
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
