import { type NextRequest, NextResponse } from "next/server"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_MODEL = "llama-3.3-70b-versatile"

export async function POST(request: NextRequest) {
  try {
    const { title, description, technicalSpecs, uniqueFeatures, problemSolved } = await request.json()

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 })
    }

    const groqApiKey = process.env.GROQ_API_KEY
    if (!groqApiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not configured" }, { status: 500 })
    }

    const inventionDisclosure = [
      description,
      technicalSpecs ? `\nTechnical Specifications:\n${technicalSpecs}` : "",
      uniqueFeatures ? `\nUnique Features:\n${uniqueFeatures}` : "",
      problemSolved ? `\nProblem Solved:\n${problemSolved}` : "",
    ]
      .filter(Boolean)
      .join("\n")

    const prompt = `You are a registered Indian Patent Agent with 20 years of experience drafting patent specifications under the Indian Patents Act, 1970. Write a COMPLETE SPECIFICATION (Form 2) for an Indian patent application.

INVENTION TITLE: ${title}

INVENTION DISCLOSURE:
${inventionDisclosure}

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

Use formal Indian patent language throughout. Use British English spelling (e.g., "characterised", "optimisation", "utilise"). Do NOT use markdown formatting — output plain text only with section headers in ALL CAPS.`

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000)

    let draft: string
    try {
      const groqResponse = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 8192,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!groqResponse.ok) {
        const errText = await groqResponse.text()
        console.error("Groq API error:", errText)
        return NextResponse.json({ error: "Failed to generate patent draft from AI" }, { status: 500 })
      }

      const groqData = await groqResponse.json()
      draft = groqData.choices?.[0]?.message?.content ?? ""
    } catch (fetchError: unknown) {
      clearTimeout(timeoutId)
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        return NextResponse.json({ error: "AI request timed out" }, { status: 504 })
      }
      throw fetchError
    }

    // Optionally call the Python microservice for patentability analysis
    let analysis: unknown = null
    try {
      const analyzeResponse = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: `${title}\n\n${inventionDisclosure}` }),
        signal: AbortSignal.timeout(10000),
      })
      if (analyzeResponse.ok) {
        analysis = await analyzeResponse.json()
      }
    } catch {
      // Python microservice not running — proceed without analysis
    }

    return NextResponse.json({
      draft,
      patentDraft: draft,
      success: true,
      ...(analysis ? { analysis } : {}),
    })
  } catch (error) {
    console.error("Error generating patent draft:", error)
    return NextResponse.json({ error: "Failed to generate patent draft" }, { status: 500 })
  }
}
