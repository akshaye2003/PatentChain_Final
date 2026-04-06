import { type NextRequest, NextResponse } from "next/server"

const SECTION_HEADERS = new Set([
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
])

function isSection(line: string): boolean {
  const upper = line.trim().toUpperCase()
  if (SECTION_HEADERS.has(upper)) return true
  for (const header of SECTION_HEADERS) {
    if (upper.startsWith(header)) return true
  }
  return false
}

async function generateJsPDF(title: string, content: string): Promise<Buffer> {
  // Fallback when patent-ai /pdf is unavailable — patent draft PDF only (not search report).
  const { jsPDF } = await import("jspdf")

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginLeft = 72
  const marginRight = 72
  const marginTop = 72
  const marginBottom = 72
  const contentWidth = pageWidth - marginLeft - marginRight
  const claimIndent = 28
  const bodyLineHeight = 16
  const sectionLineHeight = 17

  let y = marginTop

  function checkPageBreak(neededHeight: number) {
    if (y + neededHeight > pageHeight - marginBottom) {
      doc.addPage()
      y = marginTop
    }
  }

  // --- Cover — Indian Patent (Form 2 Complete Specification) ---
  doc.setFont("helvetica", "normal")
  doc.setFontSize(12)
  doc.setTextColor(85, 85, 85)
  const actTitle = "THE PATENTS ACT, 1970"
  doc.text(actTitle, (pageWidth - doc.getTextWidth(actTitle)) / 2, pageHeight / 2 - 90)
  doc.setFontSize(10)
  doc.setTextColor(120, 120, 120)
  const actSub = "(39 of 1970)"
  doc.text(actSub, (pageWidth - doc.getTextWidth(actSub)) / 2, pageHeight / 2 - 74)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(22)
  doc.setTextColor(0, 0, 0)
  const coverTitle = "COMPLETE SPECIFICATION"
  const coverTitleWidth = doc.getTextWidth(coverTitle)
  doc.text(coverTitle, (pageWidth - coverTitleWidth) / 2, pageHeight / 2 - 48)

  doc.setFont("helvetica", "italic")
  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  const formRef = "(See Section 10; Rule 13)"
  doc.text(formRef, (pageWidth - doc.getTextWidth(formRef)) / 2, pageHeight / 2 - 34)

  doc.setDrawColor(20, 20, 20)
  doc.setLineWidth(1)
  doc.line(marginLeft, pageHeight / 2 - 24, pageWidth - marginRight, pageHeight / 2 - 24)

  doc.setFont("helvetica", "bold")
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(13)
  const titleLines = doc.splitTextToSize(title.toUpperCase(), contentWidth)
  const titleLineStep = 20
  const titleBlockHeight = titleLines.length * titleLineStep
  let ty = pageHeight / 2 - 4
  for (const line of titleLines) {
    const lw = doc.getTextWidth(line)
    doc.text(line, (pageWidth - lw) / 2, ty)
    ty += titleLineStep
  }

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(60, 60, 60)
  const meta = "Complete Specification draft \u2014 generated for review; not a filed document."
  doc.text(meta, (pageWidth - doc.getTextWidth(meta)) / 2, pageHeight / 2 + titleBlockHeight + 8)
  const sub = "Prepared by PatentChain AI System"
  doc.text(sub, (pageWidth - doc.getTextWidth(sub)) / 2, pageHeight / 2 + titleBlockHeight + 26)
  doc.setFontSize(9)
  doc.setFont("helvetica", "italic")
  doc.setTextColor(120, 120, 120)
  const legal = "This draft is not legal advice."
  doc.text(legal, (pageWidth - doc.getTextWidth(legal)) / 2, pageHeight / 2 + titleBlockHeight + 48)
  doc.setTextColor(0, 0, 0)

  // --- Body ---
  doc.addPage()
  y = marginTop

  const lines = content.split("\n")
  let inClaims = false
  const claimStart = /^\d+[.)]\s/

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      y += 6
      continue
    }

    const upper = line.toUpperCase()
    if (isSection(line)) {
      inClaims = upper === "CLAIMS" || upper.startsWith("CLAIMS ")
      checkPageBreak(36)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(13)
      doc.text(line.toUpperCase(), marginLeft, y)
      y += 8
      doc.setDrawColor(100, 100, 100)
      doc.setLineWidth(0.75)
      doc.line(marginLeft, y, pageWidth - marginRight, y)
      y += sectionLineHeight
    } else {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(11)
      const isClaimLine = inClaims && (claimStart.test(line) || line.toLowerCase().startsWith("claim"))
      const left = isClaimLine ? marginLeft + claimIndent : marginLeft
      const width = isClaimLine ? contentWidth - claimIndent : contentWidth
      const wrapped = doc.splitTextToSize(line, width)
      for (const wrappedLine of wrapped) {
        checkPageBreak(bodyLineHeight)
        doc.text(wrappedLine, left, y)
        y += bodyLineHeight
      }
      y += 4
    }
  }

  const pdfArrayBuffer = doc.output("arraybuffer")
  return Buffer.from(pdfArrayBuffer)
}

export async function POST(request: NextRequest) {
  try {
    const { title, content } = await request.json()

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 })
    }

    const filename = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_patent_draft.pdf`

    // Prefer /pdf: formats the existing draft with ReportLab (sections preserved, no second LLM).
    // /draft would regenerate from scratch and can truncate or drop CLAIMS.
    try {
      const pyResponse = await fetch("http://localhost:8000/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
        signal: AbortSignal.timeout(60000),
      })

      if (pyResponse.ok) {
        const pdfBuffer = Buffer.from(await pyResponse.arrayBuffer())
        return new NextResponse(pdfBuffer, {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename}"`,
          },
        })
      }
    } catch {
      // Python microservice not available — fall back to jsPDF
    }

    // Fallback: use jsPDF (runs in Node.js environment)
    const pdfBuffer = await generateJsPDF(title, content)

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error generating PDF:", error)
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 })
  }
}
