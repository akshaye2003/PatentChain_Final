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

async function generateJsPDF(title: string, content: string, applicantName = "", applicationNo = ""): Promise<Buffer> {
  // Fallback when patent-ai /pdf is unavailable — formal legal patent style.
  const { jsPDF } = await import("jspdf")

  // A4 in pt: 595.28 × 841.89
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginLeft = 100   // wider left for binding + line numbers
  const marginRight = 57
  const marginTop = 72
  const marginBottom = 72
  const contentWidth = pageWidth - marginLeft - marginRight
  const claimIndent = 30
  const bodyFontSize = 12
  const bodyLineHeight = 18  // ~1.5× spacing
  const sectionLineHeight = 20
  const GREY: [number, number, number] = [153, 153, 153]

  let y = marginTop
  let pageNum = 1

  function drawPageChrome() {
    if (pageNum <= 1) return  // cover page — no chrome
    // Header rule + page number
    doc.setDrawColor(...GREY)
    doc.setLineWidth(0.4)
    doc.line(marginLeft, marginTop - 12, pageWidth - marginRight, marginTop - 12)
    doc.setFont("times", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...GREY)
    doc.text(`Page ${pageNum}`, pageWidth - marginRight, marginTop - 18, { align: "right" })
    // Footer rule + text
    doc.line(marginLeft, pageHeight - marginBottom + 12, pageWidth - marginRight, pageHeight - marginBottom + 12)
    doc.setFontSize(8)
    doc.text("Complete Specification \u2014 Draft", pageWidth / 2, pageHeight - marginBottom + 24, { align: "center" })
    // Line numbers (every 5 lines)
    doc.setFontSize(7)
    doc.setTextColor(...GREY)
    const bodyTop = marginTop
    for (let i = 5; i <= 55; i += 5) {
      const lineY = bodyTop + i * (bodyLineHeight * 0.82)
      if (lineY > pageHeight - marginBottom) break
      doc.text(String(i), marginLeft - 14, lineY, { align: "right" })
    }
  }

  function checkPageBreak(neededHeight: number) {
    if (y + neededHeight > pageHeight - marginBottom) {
      doc.addPage()
      pageNum++
      y = marginTop
      drawPageChrome()
    }
  }

  // ══════════════════════════════════════════════════════════════
  // COVER PAGE — clean, formal, legal-style
  // ══════════════════════════════════════════════════════════════
  // Thin border
  doc.setDrawColor(...GREY)
  doc.setLineWidth(0.5)
  doc.rect(50, 50, pageWidth - 100, pageHeight - 100)

  let cy = pageHeight / 2 - 130

  doc.setFont("times", "normal")
  doc.setFontSize(11)
  doc.setTextColor(50, 50, 50)
  doc.text("THE PATENTS ACT, 1970", pageWidth / 2, cy, { align: "center" })
  cy += 16
  doc.setFontSize(10)
  doc.setTextColor(...GREY)
  doc.text("(39 of 1970)", pageWidth / 2, cy, { align: "center" })
  cy += 30

  // Short rule
  doc.setDrawColor(...GREY)
  doc.setLineWidth(0.5)
  const ruleW = 200
  doc.line((pageWidth - ruleW) / 2, cy, (pageWidth + ruleW) / 2, cy)
  cy += 24

  doc.setFont("times", "bold")
  doc.setFontSize(22)
  doc.setTextColor(0, 0, 0)
  doc.text("COMPLETE SPECIFICATION", pageWidth / 2, cy, { align: "center" })
  cy += 18
  doc.setFont("times", "italic")
  doc.setFontSize(9)
  doc.setTextColor(...GREY)
  doc.text("(See Section 10; Rule 13)", pageWidth / 2, cy, { align: "center" })
  cy += 20

  doc.line((pageWidth - ruleW) / 2, cy, (pageWidth + ruleW) / 2, cy)
  cy += 36

  // Title
  doc.setFont("times", "bold")
  doc.setFontSize(15)
  doc.setTextColor(0, 0, 0)
  const titleLines = doc.splitTextToSize(title.toUpperCase(), contentWidth)
  for (const tl of titleLines) {
    doc.text(tl, pageWidth / 2, cy, { align: "center" })
    cy += 20
  }
  cy += 50

  // Placeholders
  doc.setFont("times", "normal")
  doc.setFontSize(11)
  doc.setTextColor(50, 50, 50)
  doc.text(`Applicant: ${applicantName || "___________________________"}`, pageWidth / 2, cy, { align: "center" })
  cy += 20
  const now = new Date()
  const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })
  doc.text(`Date: ${dateStr}`, pageWidth / 2, cy, { align: "center" })
  cy += 20
  doc.text(`Application No.: ${applicationNo || "_______________"}`, pageWidth / 2, cy, { align: "center" })
  cy += 50

  doc.setFont("times", "italic")
  doc.setFontSize(9)
  doc.setTextColor(...GREY)
  doc.text("Draft generated for review \u2014 not a filed document.", pageWidth / 2, cy, { align: "center" })
  cy += 14
  doc.text("This draft is not legal advice.", pageWidth / 2, cy, { align: "center" })

  // ══════════════════════════════════════════════════════════════
  // BODY PAGES
  // ══════════════════════════════════════════════════════════════
  doc.addPage()
  pageNum++
  y = marginTop
  drawPageChrome()

  const lines = content.split("\n")
  let inClaims = false
  const claimStart = /^\d+[.)]\s/
  const independentClaim = /^\s*(1|8|13)[.)]\s/
  const paraNumRe = /^\[(\d{4})\]\s*/

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      y += 6
      continue
    }

    const upper = line.toUpperCase()
    if (isSection(line)) {
      inClaims = upper === "CLAIMS" || upper.startsWith("CLAIMS ")
      checkPageBreak(38)
      // Section header — bold serif, grey rule underneath
      doc.setFont("times", "bold")
      doc.setFontSize(13)
      doc.setTextColor(0, 0, 0)
      doc.text(line.toUpperCase(), marginLeft, y)
      y += 6
      doc.setDrawColor(...GREY)
      doc.setLineWidth(0.4)
      doc.line(marginLeft, y, pageWidth - marginRight, y)
      y += sectionLineHeight
    } else if (paraNumRe.test(line)) {
      const match = line.match(paraNumRe)!
      const rest = line.slice(match[0].length)
      checkPageBreak(bodyLineHeight)
      // Bold para number + normal text
      doc.setFont("times", "bold")
      doc.setFontSize(bodyFontSize)
      doc.setTextColor(0, 0, 0)
      const tag = `[${match[1]}]`
      doc.text(tag, marginLeft, y)
      const tagW = doc.getTextWidth(tag) + 6
      doc.setFont("times", "normal")
      const wrapped = doc.splitTextToSize(rest, contentWidth - tagW)
      for (let i = 0; i < wrapped.length; i++) {
        checkPageBreak(bodyLineHeight)
        doc.text(wrapped[i], marginLeft + (i === 0 ? tagW : 0), y)
        y += bodyLineHeight
      }
      y += 3
    } else {
      const isClaimLine = inClaims && (claimStart.test(line) || line.toLowerCase().startsWith("claim"))
      const isIndependent = inClaims && independentClaim.test(line)
      doc.setFont("times", isIndependent ? "bold" : "normal")
      doc.setFontSize(bodyFontSize)
      doc.setTextColor(0, 0, 0)
      const left = isClaimLine ? marginLeft + claimIndent : marginLeft
      const width = isClaimLine ? contentWidth - claimIndent : contentWidth
      const wrapped = doc.splitTextToSize(line, width)
      for (const wrappedLine of wrapped) {
        checkPageBreak(bodyLineHeight)
        doc.text(wrappedLine, left, y)
        y += bodyLineHeight
      }
      y += 3
    }
  }

  const pdfArrayBuffer = doc.output("arraybuffer")
  return Buffer.from(pdfArrayBuffer)
}

export async function POST(request: NextRequest) {
  try {
    const { title, content, applicantName, applicationNo } = await request.json()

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
        body: JSON.stringify({ title, content, applicant_name: applicantName || "", application_no: applicationNo || "" }),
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
    const pdfBuffer = await generateJsPDF(title, content, applicantName || "", applicationNo || "")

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
