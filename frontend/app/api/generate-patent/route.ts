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

    const prompt = `You are a USPTO-registered patent attorney. Write a complete, professional Utility Patent application.

INVENTION TITLE: ${title}

INVENTION DISCLOSURE:
${inventionDisclosure}

Write the COMPLETE patent application with ALL these sections, using proper USPTO formatting:

TITLE OF INVENTION
[Write a precise, descriptive title]

FIELD OF THE INVENTION
[Technical field, 1-2 paragraphs]

BACKGROUND OF THE INVENTION
[Prior art, problems solved, 2-3 paragraphs]

SUMMARY OF THE INVENTION
[Brief summary, 2-3 paragraphs]

DETAILED DESCRIPTION OF THE PREFERRED EMBODIMENTS
[Full technical description, 4-6 paragraphs]

CLAIMS
[Write exactly 15 claims — start with 3 broad independent claims, then 12 dependent claims. Number each claim. Use proper patent language: "comprising", "wherein", "configured to".]

ABSTRACT
[Single paragraph, max 150 words]

Use formal USPTO language throughout.`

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
          max_tokens: 4096,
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
