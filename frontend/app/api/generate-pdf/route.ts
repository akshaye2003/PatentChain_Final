import { type NextRequest, NextResponse } from "next/server"

const SECTION_HEADERS = new Set([
  "TITLE OF INVENTION",
  "FIELD OF THE INVENTION",
  "BACKGROUND OF THE INVENTION",
  "SUMMARY OF THE INVENTION",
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
  // Dynamically import jsPDF to avoid SSR issues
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

  let y = marginTop

  function checkPageBreak(neededHeight: number) {
    if (y + neededHeight > pageHeight - marginBottom) {
      doc.addPage()
      y = marginTop
    }
  }

  // --- Cover Page ---
  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  const coverTitle = "PATENT APPLICATION"
  const coverTitleWidth = doc.getTextWidth(coverTitle)
  doc.text(coverTitle, (pageWidth - coverTitleWidth) / 2, pageHeight / 2 - 40)

  doc.setFontSize(14)
  const titleLines = doc.splitTextToSize(title.toUpperCase(), contentWidth)
  const titleBlockHeight = titleLines.length * 18
  let ty = pageHeight / 2
  for (const line of titleLines) {
    const lw = doc.getTextWidth(line)
    doc.text(line, (pageWidth - lw) / 2, ty)
    ty += 18
  }

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  const sub = "Prepared by PatentChain AI System"
  const subw = doc.getTextWidth(sub)
  doc.text(sub, (pageWidth - subw) / 2, pageHeight / 2 + titleBlockHeight + 20)

  // --- Content Pages ---
  doc.addPage()
  y = marginTop

  const lines = content.split("\n")

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      y += 8
      continue
    }

    if (isSection(line)) {
      checkPageBreak(30)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.text(line.toUpperCase(), marginLeft, y)
      y += 6
      // Underline
      doc.setDrawColor(100, 100, 100)
      doc.setLineWidth(0.5)
      doc.line(marginLeft, y, pageWidth - marginRight, y)
      y += 14
    } else {
      doc.setFont("helvetica", "normal")
      doc.setFontSize(10)
      const wrapped = doc.splitTextToSize(line, contentWidth)
      for (const wrappedLine of wrapped) {
        checkPageBreak(14)
        doc.text(wrappedLine, marginLeft, y)
        y += 14
      }
      y += 4
    }
  }

  // Return as Buffer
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

    // First: try the Python microservice for a professional reportlab PDF
    try {
      const pyResponse = await fetch("http://localhost:8000/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: content }),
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
