"use client"

import { type PointerEvent as ReactPointerEvent, useMemo, useRef, useState } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Brain, Download, FileText, Loader2, Sparkles, Shapes, Box, ArrowRight, Type, CheckCircle, Trash2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

type FigureType = "block-diagram" | "flowchart" | "device-layout"
type FigureStatus = "Draft" | "Needs Review" | "Approved"
type FigureElement = FigureBox | FigureArrow | FigureLabel

interface FigureBox { id: string; kind: "box"; x: number; y: number; w: number; h: number; label: string; refNo: string }
interface FigureArrow { id: string; kind: "arrow"; from: string; to: string; label: string; labelOffsetX?: number; labelOffsetY?: number }
interface FigureLabel { id: string; kind: "label"; x: number; y: number; text: string }
interface PatentFigure { id: string; title: string; type: FigureType; status: FigureStatus; elements: FigureElement[] }
interface DragState { elementId: string; kind: "box" | "label" | "arrow-label"; startPointerX: number; startPointerY: number; originX: number; originY: number }

const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`

const DRAFT_SECTION_HEADERS = new Set([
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

function getDraftSummary(text: string) {
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).length : 0
  const sections: string[] = []
  for (const raw of text.split("\n")) {
    const line = raw.trim()
    if (!line) continue
    const u = line.toUpperCase()
    if (DRAFT_SECTION_HEADERS.has(u)) sections.push(line)
  }
  const maxPreview = 400
  const preview = trimmed.slice(0, maxPreview)
  const truncated = trimmed.length > maxPreview
  return { words, sections, preview, truncated }
}

const COMPONENT_STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "this",
  "to",
  "when",
  "with",
])

function toTitleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function normalizeComponentLabel(value: string) {
  return toTitleCase(
    value
      .toLowerCase()
      .replace(/\([^)]*\)/g, " ")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/\b(the|a|an|its|their|each|any)\b/g, " ")
      .replace(/\b(that|which|used|configured|adapted|designed|enabled|configured to|operable to|capable of)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  )
}

function splitListedComponents(value: string) {
  return value
    .split(/,| and | with | plus /i)
    .map((part) => normalizeComponentLabel(part))
    .filter((part) => {
      if (!part) return false
      const words = part.toLowerCase().split(/\s+/).filter(Boolean)
      return words.length >= 1 && !words.every((word) => COMPONENT_STOP_WORDS.has(word))
    })
}

function extractListedComponents(description: string) {
  const patterns = [
    /\b(?:includes|including|comprises|comprising|consists of|featuring)\b([^.;:\n]+)/gi,
    /\b(?:system includes|system comprises|device includes|device comprises)\b([^.;:\n]+)/gi,
  ]
  const components: string[] = []

  for (const pattern of patterns) {
    let match: RegExpExecArray | null
    while ((match = pattern.exec(description)) !== null) {
      components.push(...splitListedComponents(match[1]))
    }
  }

  return components
}

function extractComponentKeywords(title: string, description: string) {
  const keywordPattern =
    /\b([a-z0-9-]+(?:\s+[a-z0-9-]+){0,3}\s+(?:sensor|sensors|module|modules|controller|controllers|engine|engines|dashboard|pump|app|application|battery|processor|processing unit|unit|gateway|server|device|devices|actuator|actuators|motor|motors|valve|valves|interface|interfaces|platform|platforms|camera|cameras|detector|detectors|monitor|monitors|wearable|housing|network|node|nodes))\b/gi
  const source = `${title}. ${description}`
  const matches: string[] = []
  let match: RegExpExecArray | null

  while ((match = keywordPattern.exec(source)) !== null) {
    matches.push(normalizeComponentLabel(match[1]))
  }

  return matches
}

function uniqueComponents(title: string, description: string) {
  const candidates = [
    ...extractListedComponents(description),
    ...extractComponentKeywords(title, description),
  ]

  const normalizedTitle = normalizeComponentLabel(title)
  if (normalizedTitle && normalizedTitle.split(/\s+/).length <= 4) {
    candidates.unshift(normalizedTitle)
  }

  const seen = new Set<string>()
  const unique = candidates.filter((candidate) => {
    const key = candidate.toLowerCase()
    if (!candidate || seen.has(key)) return false
    seen.add(key)
    return true
  })

  return unique.slice(0, 5)
}

function classifyComponent(label: string) {
  const value = label.toLowerCase()
  if (/(sensor|camera|detector|monitor)/.test(value)) return "input"
  if (/(controller|engine|processor|processing unit|gateway|server|node)/.test(value)) return "processing"
  if (/(pump|motor|valve|actuator)/.test(value)) return "actuation"
  if (/(app|dashboard|interface|platform|display)/.test(value)) return "notification"
  if (/(battery|housing|wearable|device|module|unit|network)/.test(value)) return "support"
  return "general"
}

function summarizeInvention(title: string) {
  const normalized = normalizeComponentLabel(title)
  if (!normalized) return "System"
  const words = normalized.split(/\s+/)
  return words.slice(0, 4).join(" ")
}

/** Extract component names + reference numerals from the LLM draft text.
 *  Looks for patterns like "component name (100)" in the detailed description. */
function parseDraftComponents(draftText: string): { label: string; refNo: string }[] {
  // Match patterns like "soil moisture sensor (100)", "microcontroller (200)", etc.
  const refPattern = /\b([a-zA-Z][a-zA-Z\s-]{2,40}?)\s*\((\d{2,4})\)/g
  const seen = new Set<string>()
  const components: { label: string; refNo: string }[] = []

  let match: RegExpExecArray | null
  while ((match = refPattern.exec(draftText)) !== null) {
    const rawLabel = match[1].trim()
    const refNo = match[2]

    // Skip things that are clearly not components (paragraph numbers, claim refs, years)
    if (/^\d/.test(rawLabel)) continue
    if (/^(claim|step|fig|figure|section|paragraph|page|item|act|rule)/i.test(rawLabel)) continue
    if (parseInt(refNo) > 999 || parseInt(refNo) < 10) continue

    const label = toTitleCase(rawLabel.replace(/\s+/g, " "))
    const key = label.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    components.push({ label, refNo })
  }

  return components.slice(0, 8)
}

function createFigureTitle(figureType: FigureType, index: number, title: string) {
  const subject = summarizeInvention(title)
  if (figureType === "block-diagram") return `FIG. ${index + 1} ${subject} System Architecture`
  if (figureType === "flowchart") return `FIG. ${index + 1} ${subject} Operating Method`
  return `FIG. ${index + 1} ${subject} Device Layout`
}

function createFlowSteps(components: string[]) {
  const classified = components.map((component) => ({
    label: component,
    type: classifyComponent(component),
  }))

  const pick = (type: string) => classified.find((component) => component.type === type)?.label
  const input = pick("input")
  const processing = pick("processing")
  const actuation = pick("actuation")
  const notification = pick("notification")

  if (input || processing || actuation || notification) {
    return [
      input ? `Receive Data From ${input}` : "Receive Invention Data",
      processing ? `Analyze Data In ${processing}` : "Analyze The Received Data",
      actuation ? `Execute Control Through ${actuation}` : notification ? `Prepare Output For ${notification}` : "Generate A System Response",
      notification ? `Send Results To ${notification}` : actuation ? `Confirm Action Status` : "Deliver The Output",
    ]
  }

  if (components.length >= 3) {
    return [`Receive ${components[0]}`, `Process With ${components[1]}`, `Deliver Through ${components[2]}`]
  }

  return ["Receive Input Data", "Analyze The Invention Logic", "Deliver The System Output"]
}

function createBlockLayout(components: { label: string; refNo: string }[]) {
  const grouped = {
    input: [] as { label: string; refNo: string }[],
    processing: [] as { label: string; refNo: string }[],
    actuation: [] as { label: string; refNo: string }[],
    notification: [] as { label: string; refNo: string }[],
    support: [] as { label: string; refNo: string }[],
    general: [] as { label: string; refNo: string }[],
  }

  components.forEach((component) => {
    const type = classifyComponent(component.label)
    grouped[type].push(component)
  })

  const positioned: Array<{ label: string; refNo: string; x: number; y: number }> = []
  const placeColumn = (items: { label: string; refNo: string }[], x: number, startY: number) => {
    items.forEach((item, index) => {
      positioned.push({
        ...item,
        x,
        y: startY + index * 120,
      })
    })
  }

  placeColumn(grouped.input, 60, 80)
  placeColumn(grouped.processing.length > 0 ? grouped.processing : grouped.general.slice(0, 1), 300, 120)
  placeColumn([...grouped.actuation, ...grouped.notification, ...grouped.general.slice(1)], 540, 80)
  placeColumn(grouped.support, 300, 280)

  if (positioned.length === 0) {
    return components.map((component, index) => ({
      ...component,
      x: 70 + index * 190,
      y: 140,
    }))
  }

  return positioned.slice(0, 5)
}

function createArchitectureArrows(boxes: FigureBox[]) {
  const arrows: FigureArrow[] = []
  const byType = {
    input: boxes.filter((box) => classifyComponent(box.label) === "input"),
    processing: boxes.filter((box) => classifyComponent(box.label) === "processing"),
    actuation: boxes.filter((box) => classifyComponent(box.label) === "actuation"),
    notification: boxes.filter((box) => classifyComponent(box.label) === "notification"),
    support: boxes.filter((box) => classifyComponent(box.label) === "support"),
    general: boxes.filter((box) => classifyComponent(box.label) === "general"),
  }

  const primaryProcessing = byType.processing[0] ?? byType.general[0] ?? boxes[0]
  const addArrow = (from?: FigureBox, to?: FigureBox, label = "") => {
    if (!from || !to || from.id === to.id) return
    const exists = arrows.some((arrow) => arrow.from === from.id && arrow.to === to.id)
    if (exists) return
    arrows.push({
      id: id("arrow"),
      kind: "arrow",
      from: from.id,
      to: to.id,
      label,
      labelOffsetX: 0,
      labelOffsetY: 0,
    })
  }

  byType.input.forEach((input) => addArrow(input, primaryProcessing, "Input Data"))

  ;[...byType.actuation, ...byType.notification].forEach((output) => {
    addArrow(primaryProcessing, output, classifyComponent(output.label) === "notification" ? "Alerts" : "Control")
  })

  byType.support.forEach((support) => addArrow(support, primaryProcessing, "Support"))

  if (arrows.length === 0) {
    boxes.slice(0, -1).forEach((box, index) => addArrow(box, boxes[index + 1]))
  }

  return arrows
}

function createSequentialArrows(boxes: FigureBox[], label: string) {
  return boxes.slice(0, -1).map((box, index) => ({
    id: id("arrow"),
    kind: "arrow" as const,
    from: box.id,
    to: boxes[index + 1].id,
    label,
    labelOffsetX: 0,
    labelOffsetY: 0,
  }))
}

function createOrthogonalConnector(from: FigureBox, to: FigureBox) {
  const fromCenterX = from.x + from.w / 2
  const fromCenterY = from.y + from.h / 2
  const toCenterX = to.x + to.w / 2
  const toCenterY = to.y + to.h / 2

  const horizontalGap = Math.abs(toCenterX - fromCenterX)
  const verticalGap = Math.abs(toCenterY - fromCenterY)

  if (horizontalGap >= verticalGap) {
    const startX = toCenterX >= fromCenterX ? from.x + from.w : from.x
    const endX = toCenterX >= fromCenterX ? to.x : to.x + to.w
    const midX = startX + (endX - startX) / 2
    const startY = fromCenterY
    const endY = toCenterY
    return {
      path: `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`,
      labelX: midX,
      labelY: startY + (endY - startY) / 2 - 8,
    }
  }

  const startY = toCenterY >= fromCenterY ? from.y + from.h : from.y
  const endY = toCenterY >= fromCenterY ? to.y : to.y + to.h
  const startX = fromCenterX
  const endX = toCenterX
  const midY = startY + (endY - startY) / 2
  return {
    path: `M ${startX} ${startY} L ${startX} ${midY} L ${endX} ${midY} L ${endX} ${endY}`,
    labelX: startX + (endX - startX) / 2,
    labelY: midY - 8,
  }
}

function wrapBoxLabel(label: string, boxWidth: number) {
  const words = label.split(/\s+/).filter(Boolean)
  const maxCharsPerLine = Math.max(10, Math.floor((boxWidth - 24) / 7))
  const lines: string[] = []
  let currentLine = ""

  for (const word of words) {
    const nextLine = currentLine ? `${currentLine} ${word}` : word
    if (nextLine.length <= maxCharsPerLine) {
      currentLine = nextLine
    } else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  }

  if (currentLine) lines.push(currentLine)
  return lines.slice(0, 3)
}

function getAutoBoxHeight(label: string, boxWidth: number, baseHeight: number) {
  const lineCount = wrapBoxLabel(label, boxWidth).length
  const requiredHeight = 50 + Math.max(1, lineCount) * 15 + 12
  return Math.max(baseHeight, requiredHeight)
}

function createFigures(title: string, description: string, draftComponents?: { label: string; refNo: string }[]): PatentFigure[] {
  // If draft components with reference numerals are available, use them directly
  // so the SVG figures match the patent draft text exactly.
  const baseBoxes: { label: string; refNo: string }[] =
    draftComponents && draftComponents.length >= 2
      ? draftComponents.slice(0, 5)
      : (() => {
          const extractedComponents = uniqueComponents(title, description)
          return extractedComponents.length > 0
            ? extractedComponents.map((label, index) => ({ label, refNo: `${110 + index * 10}` }))
            : [
                { label: "Input Module", refNo: "110" },
                { label: "Processing Unit", refNo: "120" },
                { label: "Output Module", refNo: "130" },
              ]
        })()

  const blockBoxes = createBlockLayout(baseBoxes)
  const flowBoxes = createFlowSteps(baseBoxes.map((box) => box.label)).map((label, index) => ({
    label,
    refNo: `${210 + index * 10}`,
  }))
  const deviceBoxes = baseBoxes.slice(0, 4).map((box, index) => ({
    label: box.label,
    refNo: `${310 + index * 10}`,
    x: index % 2 === 0 ? 120 : 400,
    y: 90 + Math.floor(index / 2) * 135,
  }))

  const makeFigure = (figureType: FigureType, index: number): PatentFigure => {
    const sourceBoxes =
      figureType === "flowchart"
        ? flowBoxes
        : figureType === "device-layout"
          ? deviceBoxes
          : blockBoxes

    const boxes: FigureBox[] = sourceBoxes.map((box, boxIndex) => ({
      id: id("box"),
      kind: "box" as const,
      x:
        figureType === "flowchart"
          ? 230
          : "x" in box
            ? (box as { x: number }).x
            : 70 + boxIndex * 190,
      y:
        figureType === "flowchart"
          ? 60 + boxIndex * 100
          : "y" in box
            ? (box as { y: number }).y
            : 140,
      w: 150,
      h: 70,
      label: box.label,
      refNo: box.refNo,
    }))
    const arrows: FigureArrow[] =
      figureType === "block-diagram"
        ? createArchitectureArrows(boxes)
        : createSequentialArrows(boxes, figureType === "flowchart" ? "Flow" : "")
    const label: FigureLabel = { id: id("label"), kind: "label", x: 40, y: 35, text: `FIG. ${index + 1}` }
    return {
      id: id("figure"),
      title: createFigureTitle(figureType, index, title),
      type: figureType,
      status: index === 0 ? "Needs Review" : "Draft",
      elements: [...boxes, ...arrows, label],
    }
  }

  return [makeFigure("block-diagram", 0), makeFigure("flowchart", 1), makeFigure("device-layout", 2)]
}

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function PatentDraftingPage() {
  const [inventionTitle, setInventionTitle] = useState("")
  const [inventionDescription, setInventionDescription] = useState("")
  const [applicantName, setApplicantName] = useState("")
  const [applicationNo, setApplicationNo] = useState("")
  const [patentDraft, setPatentDraft] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [editedDraft, setEditedDraft] = useState("")
  const [isEdited, setIsEdited] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [showFullDraft, setShowFullDraft] = useState(false)
  const [figures, setFigures] = useState<PatentFigure[]>([])
  const [activeFigureId, setActiveFigureId] = useState("")
  const [selectedElementId, setSelectedElementId] = useState("")
  const [figureWorkspaceOpen, setFigureWorkspaceOpen] = useState(false)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const dragStateRef = useRef<DragState | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const draftSummary = useMemo(() => getDraftSummary(editedDraft), [editedDraft])

  const activeFigure = figures.find((figure) => figure.id === activeFigureId) ?? null
  const selectedElement = activeFigure?.elements.find((element) => element.id === selectedElementId) ?? null
  const boxes = activeFigure?.elements.filter((element): element is FigureBox => element.kind === "box") ?? []
  const renderedBoxes = new Map(
    boxes.map((box) => [
      box.id,
      {
        ...box,
        h: getAutoBoxHeight(box.label, box.w, box.h),
      },
    ]),
  )

  const updateFigure = (updater: (figure: PatentFigure) => PatentFigure) => {
    if (!activeFigure) return
    setFigures((current) => current.map((figure) => (figure.id === activeFigure.id ? updater(figure) : figure)))
  }

  const updateElement = (updater: (element: FigureElement) => FigureElement) => {
    if (!activeFigure || !selectedElement) return
    updateFigure((figure) => ({ ...figure, status: "Needs Review", elements: figure.elements.map((element) => (element.id === selectedElement.id ? updater(element) : element)) }))
  }

  const deleteSelectedElement = () => {
    if (!activeFigure || !selectedElement) return

    updateFigure((figure) => {
      const nextElements = figure.elements.filter((element) => {
        if (element.id === selectedElement.id) return false
        if (selectedElement.kind === "box" && element.kind === "arrow") {
          return element.from !== selectedElement.id && element.to !== selectedElement.id
        }
        return true
      })

      return {
        ...figure,
        status: "Needs Review",
        elements: nextElements,
      }
    })

    setSelectedElementId("")
    toast({ title: "Element Deleted", description: "The selected figure element was removed." })
  }

  const getSvgCoordinates = (event: ReactPointerEvent<SVGElement>) => {
    const svg = svgRef.current
    if (!svg) return null

    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY

    const matrix = svg.getScreenCTM()
    if (!matrix) return null

    const transformed = point.matrixTransform(matrix.inverse())
    return { x: transformed.x, y: transformed.y }
  }

  const beginDrag = (element: FigureBox | FigureLabel, event: ReactPointerEvent<SVGGElement>) => {
    const point = getSvgCoordinates(event)
    if (!point) return

    dragStateRef.current = {
      elementId: element.id,
      kind: element.kind,
      startPointerX: point.x,
      startPointerY: point.y,
      originX: element.x,
      originY: element.y,
    }
    setSelectedElementId(element.id)
    setIsDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const beginArrowLabelDrag = (element: FigureArrow, event: ReactPointerEvent<SVGTextElement>) => {
    const point = getSvgCoordinates(event)
    if (!point) return

    dragStateRef.current = {
      elementId: element.id,
      kind: "arrow-label",
      startPointerX: point.x,
      startPointerY: point.y,
      originX: element.labelOffsetX ?? 0,
      originY: element.labelOffsetY ?? 0,
    }
    setSelectedElementId(element.id)
    setIsDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleSvgPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const dragState = dragStateRef.current
    if (!dragState || !activeFigure) return

    const point = getSvgCoordinates(event)
    if (!point) return

    const rawNextX = Math.round(dragState.originX + (point.x - dragState.startPointerX))
    const rawNextY = Math.round(dragState.originY + (point.y - dragState.startPointerY))
    const nextX = dragState.kind === "arrow-label" ? rawNextX : Math.max(12, rawNextX)
    const nextY = dragState.kind === "arrow-label" ? rawNextY : Math.max(20, rawNextY)

    setFigures((current) =>
      current.map((figure) =>
        figure.id !== activeFigure.id
          ? figure
          : {
              ...figure,
              status: "Needs Review",
              elements: figure.elements.map((element) =>
                element.id === dragState.elementId
                  ? dragState.kind === "arrow-label" && element.kind === "arrow"
                    ? { ...element, labelOffsetX: nextX, labelOffsetY: nextY }
                    : element.kind === dragState.kind
                      ? { ...element, x: nextX, y: nextY }
                      : element
                  : element,
              ),
            },
      ),
    )
  }

  const endDrag = () => {
    if (!dragStateRef.current) return
    dragStateRef.current = null
    setIsDragging(false)
  }

  const handleGenerateDraft = async () => {
    if (!inventionTitle.trim() || !inventionDescription.trim()) {
      toast({ title: "Missing Information", description: "Please provide both invention title and description.", variant: "destructive" })
      return
    }
    setIsGenerating(true)
    try {
      const response = await fetch("/api/generate-patent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: inventionTitle, description: inventionDescription, technicalSpecs: inventionDescription, uniqueFeatures: inventionDescription, problemSolved: inventionDescription }),
      })
      if (!response.ok) throw new Error("Failed to generate patent draft")
      const data = await response.json()
      const draft = data.patentDraft ?? data.draft ?? ""
      setPatentDraft(draft)
      setEditedDraft(draft)
      setIsEdited(false)
      setIsEditing(false)
      setShowFullDraft(false)
      toast({ title: "Patent Draft Generated", description: "Your draft is ready." })
    } catch (error) {
      console.error(error)
      toast({ title: "Generation Failed", description: "Failed to generate patent draft.", variant: "destructive" })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!editedDraft) return
    setIsDownloading(true)
    try {
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: inventionTitle, content: editedDraft, applicantName, applicationNo }),
      })
      if (!response.ok) throw new Error("Failed to generate PDF")
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${inventionTitle || "patent"}_draft.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDownloadSearchReport = async () => {
    if (!inventionTitle.trim() || !inventionDescription.trim()) {
      toast({ title: "Missing Information", description: "Please provide both invention title and description.", variant: "destructive" })
      return
    }
    setIsDownloading(true)
    try {
      const response = await fetch("http://localhost:8000/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: inventionTitle, description: inventionDescription }),
      })
      if (!response.ok) throw new Error("Python service not running")
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${inventionTitle || "patent"}_search_report.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      toast({ title: "Service Unavailable", description: "Make sure the Python microservice is running on port 8000.", variant: "destructive" })
    } finally {
      setIsDownloading(false)
    }
  }

  const handleGenerateFigures = () => {
    if (!inventionTitle.trim() || !inventionDescription.trim()) {
      toast({ title: "Missing Information", description: "Add the invention details first.", variant: "destructive" })
      return
    }
    // If a draft exists, parse component names + ref numerals from it so figures match the draft text
    const draftSource = editedDraft || patentDraft
    const draftComponents = draftSource ? parseDraftComponents(draftSource) : undefined
    const next = createFigures(inventionTitle, inventionDescription, draftComponents)
    setFigures(next)
    setActiveFigureId(next[0].id)
    setSelectedElementId("")
    setFigureWorkspaceOpen(true)
    toast({
      title: "Figure Plan Generated",
      description: draftComponents && draftComponents.length >= 2
        ? `Figures synced with draft — ${draftComponents.length} components extracted.`
        : "Editable patent figures are ready in the workspace.",
    })
  }

  const addBox = () => activeFigure && updateFigure((figure) => ({ ...figure, status: "Needs Review", elements: [...figure.elements, { id: id("box"), kind: "box", x: 90, y: 260, w: 150, h: 70, label: "New Component", refNo: "190" }] }))
  const addLabel = () => activeFigure && updateFigure((figure) => ({ ...figure, status: "Needs Review", elements: [...figure.elements, { id: id("label"), kind: "label", x: 80, y: 350, text: "Reference note" }] }))
  const addArrow = () => activeFigure && boxes.length >= 2 && updateFigure((figure) => ({ ...figure, status: "Needs Review", elements: [...figure.elements, { id: id("arrow"), kind: "arrow", from: boxes[0].id, to: boxes[1].id, label: "Signal" }] }))
  const approveFigure = () => activeFigure && updateFigure((figure) => ({ ...figure, status: "Approved" }))

  const exportSvg = () => activeFigure && svgRef.current && downloadFile(`${activeFigure.title.replace(/\s+/g, "_")}.svg`, new XMLSerializer().serializeToString(svgRef.current), "image/svg+xml")
  const exportPlan = () => figures.length > 0 && downloadFile("figure-plan.json", JSON.stringify(figures, null, 2), "application/json")

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-card">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6"><Brain className="h-8 w-8 text-primary" /></div>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground mb-4">AI-Powered Patent Drafting</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Draft your patent and turn it into editable patent figures without making users draw from scratch.</p>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" />Invention Details</CardTitle><CardDescription>Use the same description to generate the patent draft and the figure plan.</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2"><Label htmlFor="title">Invention Title</Label><Input id="title" value={inventionTitle} onChange={(event) => setInventionTitle(event.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="description">Invention Description</Label><Textarea id="description" value={inventionDescription} onChange={(event) => setInventionDescription(event.target.value)} className="min-h-[280px]" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="applicant">Applicant Name</Label><Input id="applicant" placeholder="Name of applicant" value={applicantName} onChange={(event) => setApplicantName(event.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="appno">Application No.</Label><Input id="appno" placeholder="Optional" value={applicationNo} onChange={(event) => setApplicationNo(event.target.value)} /></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button onClick={handleGenerateDraft} disabled={isGenerating}>{isGenerating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating Draft...</> : <><Sparkles className="mr-2 h-4 w-4" />Generate Draft</>}</Button>
                <Button variant="secondary" onClick={handleGenerateFigures}><Shapes className="mr-2 h-4 w-4" />Generate Figure Plan</Button>
              </div>
              <Alert><AlertDescription>The figures below are structured SVG diagrams. Users adjust boxes, labels, and arrows instead of manually drawing images.</AlertDescription></Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" />Patent Draft
                    {isEdited && !isEditing && <span className="ml-2 text-xs font-normal text-primary bg-primary/10 px-2 py-0.5 rounded-full">● Edited</span>}
                  </CardTitle>
                  <CardDescription>
                    Short summary on screen — use <strong className="text-foreground">Download Patent Draft</strong> for the full formatted PDF.
                  </CardDescription>
                </div>
                {patentDraft && (
                  isEditing ? (
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => { setIsEditing(false) }}>Cancel</Button>
                      <Button size="sm" onClick={() => { setIsEdited(editedDraft !== patentDraft); setIsEditing(false) }}>Save</Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => { setShowFullDraft(true); setIsEditing(true) }}>Edit Draft</Button>
                  )
                )}
              </div>
            </CardHeader>
            <CardContent>
              {patentDraft ? (
                <div className="space-y-4">
                  {isEditing ? (
                    <Textarea
                      value={editedDraft}
                      onChange={(e) => setEditedDraft(e.target.value)}
                      className="min-h-[420px] font-mono text-sm leading-relaxed"
                    />
                  ) : showFullDraft ? (
                    <div className="space-y-2">
                      <div className="bg-muted rounded-lg p-4 max-h-[420px] overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-sm leading-relaxed">{editedDraft}</pre>
                      </div>
                      <Button size="sm" variant="ghost" className="w-full sm:w-auto" onClick={() => setShowFullDraft(false)}>
                        Show summary only
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-border bg-card/50 p-4 space-y-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Invention title</p>
                        <p className="font-serif font-semibold text-foreground mt-1">{inventionTitle || "—"}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">{draftSummary.words.toLocaleString()} words</Badge>
                        <Badge variant="outline">{draftSummary.sections.length} sections detected</Badge>
                        {isEdited ? <Badge variant="default">Edited</Badge> : null}
                      </div>
                      {draftSummary.sections.length > 0 ? (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1.5">Outline</p>
                          <ul className="text-sm text-muted-foreground list-disc list-inside space-y-0.5">
                            {draftSummary.sections.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {draftSummary.preview}
                        {draftSummary.truncated ? "…" : ""}
                      </p>
                      <Button size="sm" variant="outline" onClick={() => setShowFullDraft(true)}>
                        Show full draft text
                      </Button>
                    </div>
                  )}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button onClick={handleDownloadPDF} disabled={isDownloading} className="w-full">{isDownloading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating PDF...</> : <><Download className="mr-2 h-4 w-4" />Download Patent Draft</>}</Button>
                    <Button onClick={handleDownloadSearchReport} disabled={isDownloading} variant="secondary" className="w-full">{isDownloading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating Report...</> : <><FileText className="mr-2 h-4 w-4" />Download Search Report</>}</Button>
                  </div>
                </div>
              ) : <div className="bg-muted rounded-lg p-10 text-center text-muted-foreground">No draft generated yet.</div>}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-card border-y border-border">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shapes className="h-5 w-5 text-primary" />Patent Figures Workspace</CardTitle>
              <CardDescription>Open the figure planner in a focused popup so the editing workspace feels separate from the drafting page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert><AlertDescription>Generate the figure plan to open a dedicated editing popup with the figure list, SVG canvas, and inspector.</AlertDescription></Alert>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleGenerateFigures}><Shapes className="mr-2 h-4 w-4" />Generate Figure Plan</Button>
                <Button variant="outline" onClick={() => setFigureWorkspaceOpen(true)} disabled={figures.length === 0}>Open Existing Workspace</Button>
                {figures.length > 0 ? <Badge variant="outline">{figures.length} figures ready</Badge> : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Dialog open={figureWorkspaceOpen} onOpenChange={setFigureWorkspaceOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[94vw] xl:max-w-[1400px]">
          <DialogHeader>
            <DialogTitle>Patent Figures Workspace</DialogTitle>
            <DialogDescription>Review the generated figure plan and adjust structured elements instead of drawing manually.</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="flex flex-wrap gap-3 justify-center">
              <Button onClick={handleGenerateFigures}><Shapes className="mr-2 h-4 w-4" />Generate Draft Figures</Button>
              <Button variant="outline" onClick={addBox} disabled={!activeFigure}><Box className="mr-2 h-4 w-4" />Add Box</Button>
              <Button variant="outline" onClick={addArrow} disabled={!activeFigure || boxes.length < 2}><ArrowRight className="mr-2 h-4 w-4" />Add Arrow</Button>
              <Button variant="outline" onClick={addLabel} disabled={!activeFigure}><Type className="mr-2 h-4 w-4" />Add Label</Button>
              <Button variant="secondary" onClick={approveFigure} disabled={!activeFigure}><CheckCircle className="mr-2 h-4 w-4" />Approve Figure</Button>
              <Button variant="outline" onClick={exportSvg} disabled={!activeFigure}><Download className="mr-2 h-4 w-4" />Export SVG</Button>
              <Button variant="outline" onClick={exportPlan} disabled={figures.length === 0}><Download className="mr-2 h-4 w-4" />Export Plan JSON</Button>
            </div>

            {figures.length === 0 ? (
              <Card><CardContent className="py-16 text-center"><p className="text-lg font-medium mb-2">No figure plan yet</p><p className="text-muted-foreground mb-4">Generate draft figures from the invention summary to open the editor.</p><Button onClick={handleGenerateFigures}><Shapes className="mr-2 h-4 w-4" />Start Figures Workspace</Button></CardContent></Card>
            ) : (
              <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)_320px]">
                <Card>
                  <CardHeader><CardTitle className="text-lg">Figure Plan</CardTitle><CardDescription>Select a figure to edit.</CardDescription></CardHeader>
                  <CardContent className="space-y-3">
                    {figures.map((figure) => (
                      <button key={figure.id} type="button" onClick={() => { setActiveFigureId(figure.id); setSelectedElementId("") }} className={`w-full rounded-lg border p-3 text-left ${activeFigureId === figure.id ? "border-primary bg-primary/5" : "border-border bg-background"}`}>
                        <div className="flex items-center justify-between gap-3"><div><p className="font-medium">{figure.title}</p><p className="text-sm text-muted-foreground">{figure.type.replace("-", " ")}</p></div><Badge variant={figure.status === "Approved" ? "default" : "outline"}>{figure.status}</Badge></div>
                      </button>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="text-lg">{activeFigure?.title ?? "Patent Figure Preview"}</CardTitle><CardDescription>Click any shape, connector, or label to edit it from the inspector.</CardDescription></CardHeader>
                  <CardContent>{activeFigure ? (
                    <div className="rounded-xl border border-border bg-white p-4 overflow-auto">
                      <svg ref={svgRef} viewBox="0 0 760 420" className={`w-full min-h-[420px] ${isDragging ? "cursor-grabbing" : "cursor-default"}`} onPointerMove={handleSvgPointerMove} onPointerUp={endDrag} onPointerLeave={endDrag} onPointerCancel={endDrag}>
                        <defs><marker id="arrow-head" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#111111" /></marker></defs>
                        <rect x="1" y="1" width="758" height="418" fill="#ffffff" stroke="#111111" strokeWidth="1.5" />
                        {activeFigure.elements.map((element) => {
                          if (element.kind === "arrow") {
                            const from = renderedBoxes.get(element.from)
                            const to = renderedBoxes.get(element.to)
                            if (!from || !to) return null
                            const connector = createOrthogonalConnector(from, to)
                            return <g key={element.id} onClick={() => setSelectedElementId(element.id)} className="cursor-pointer"><path d={connector.path} fill="none" stroke={selectedElementId === element.id ? "#16a34a" : "#111111"} strokeWidth={selectedElementId === element.id ? 2.5 : 1.8} markerEnd="url(#arrow-head)" strokeLinejoin="round" strokeLinecap="square" />{element.label ? <text x={connector.labelX + (element.labelOffsetX ?? 0)} y={connector.labelY + (element.labelOffsetY ?? 0)} textAnchor="middle" fontSize="11" className="cursor-move select-none" onPointerDown={(event) => beginArrowLabelDrag(element, event)}>{element.label}</text> : null}</g>
                          }
                          if (element.kind === "label") return <g key={element.id} onPointerDown={(event) => beginDrag(element, event)} onClick={() => setSelectedElementId(element.id)} className="cursor-move"><text x={element.x} y={element.y} fontSize="13" fontWeight={selectedElementId === element.id ? 700 : 500} fill={selectedElementId === element.id ? "#16a34a" : "#111111"}>{element.text}</text></g>
                          return <g key={element.id} onPointerDown={(event) => beginDrag(element, event)} onClick={() => setSelectedElementId(element.id)} className="cursor-move"><rect x={element.x} y={element.y} width={element.w} height={getAutoBoxHeight(element.label, element.w, element.h)} fill="#ffffff" stroke={selectedElementId === element.id ? "#16a34a" : "#111111"} strokeWidth={selectedElementId === element.id ? 2.4 : 1.6} rx="4" /><line x1={element.x + 8} y1={element.y + 24} x2={element.x + element.w - 8} y2={element.y + 24} stroke={selectedElementId === element.id ? "#16a34a" : "#111111"} strokeWidth="1" /><text x={element.x + 12} y={element.y + 17} fontSize="11" fontWeight="600">{element.refNo}</text><text x={element.x + element.w / 2} y={element.y + 42} textAnchor="middle" fontSize="12">{wrapBoxLabel(element.label, element.w).map((line, index) => <tspan key={`${element.id}-line-${index}`} x={element.x + element.w / 2} dy={index === 0 ? 0 : 15}>{line}</tspan>)}</text></g>
                        })}
                      </svg>
                    </div>
                  ) : <div className="rounded-lg bg-muted p-12 text-center text-muted-foreground">Select a figure from the left.</div>}</CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="text-lg">Inspector</CardTitle><CardDescription>Users tweak structured elements here instead of drawing manually.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">{activeFigure ? (
                    <>
                      <div className="space-y-2"><Label>Figure Title</Label><Input value={activeFigure.title} onChange={(event) => updateFigure((figure) => ({ ...figure, title: event.target.value, status: "Needs Review" }))} /></div>
                      {selectedElement ? selectedElement.kind === "box" ? (
                        <>
                          <div className="flex justify-end"><Button variant="destructive" size="sm" onClick={deleteSelectedElement}><Trash2 className="mr-2 h-4 w-4" />Delete Box</Button></div>
                          <div className="space-y-2"><Label>Component Label</Label><Input value={selectedElement.label} onChange={(event) => updateElement((element) => element.kind === "box" ? { ...element, label: event.target.value } : element)} /></div>
                          <div className="space-y-2"><Label>Reference Numeral</Label><Input value={selectedElement.refNo} onChange={(event) => updateElement((element) => element.kind === "box" ? { ...element, refNo: event.target.value } : element)} /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2"><Label>X</Label><Input type="number" value={selectedElement.x} onChange={(event) => updateElement((element) => element.kind === "box" ? { ...element, x: Number(event.target.value) } : element)} /></div>
                            <div className="space-y-2"><Label>Y</Label><Input type="number" value={selectedElement.y} onChange={(event) => updateElement((element) => element.kind === "box" ? { ...element, y: Number(event.target.value) } : element)} /></div>
                          </div>
                        </>
                      ) : selectedElement.kind === "label" ? (
                        <>
                          <div className="flex justify-end"><Button variant="destructive" size="sm" onClick={deleteSelectedElement}><Trash2 className="mr-2 h-4 w-4" />Delete Label</Button></div>
                          <div className="space-y-2"><Label>Label Text</Label><Input value={selectedElement.text} onChange={(event) => updateElement((element) => element.kind === "label" ? { ...element, text: event.target.value } : element)} /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2"><Label>X</Label><Input type="number" value={selectedElement.x} onChange={(event) => updateElement((element) => element.kind === "label" ? { ...element, x: Number(event.target.value) } : element)} /></div>
                            <div className="space-y-2"><Label>Y</Label><Input type="number" value={selectedElement.y} onChange={(event) => updateElement((element) => element.kind === "label" ? { ...element, y: Number(event.target.value) } : element)} /></div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-end"><Button variant="destructive" size="sm" onClick={deleteSelectedElement}><Trash2 className="mr-2 h-4 w-4" />Delete Arrow</Button></div>
                          <div className="space-y-2"><Label>From</Label><select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={selectedElement.from} onChange={(event) => updateElement((element) => element.kind === "arrow" ? { ...element, from: event.target.value } : element)}>{boxes.map((box) => <option key={box.id} value={box.id}>{box.refNo} {box.label}</option>)}</select></div>
                          <div className="space-y-2"><Label>To</Label><select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={selectedElement.to} onChange={(event) => updateElement((element) => element.kind === "arrow" ? { ...element, to: event.target.value } : element)}>{boxes.map((box) => <option key={box.id} value={box.id}>{box.refNo} {box.label}</option>)}</select></div>
                          <div className="space-y-2"><Label>Connector Label</Label><Input value={selectedElement.label} onChange={(event) => updateElement((element) => element.kind === "arrow" ? { ...element, label: event.target.value } : element)} /></div>
                        </>
                      ) : <Alert><AlertDescription>Select a box, arrow, or label on the canvas to edit it.</AlertDescription></Alert>}
                    </>
                  ) : <p className="text-sm text-muted-foreground">Generate or select a figure to begin editing.</p>}</CardContent>
                </Card>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  )
}
