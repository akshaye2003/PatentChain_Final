/**
 * Renders VIT-BTech-Thesis-PatentChain.html to PDF using headless Chrome (Puppeteer).
 */
import puppeteer from "puppeteer"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const htmlPath = path.join(__dirname, "VIT-BTech-Thesis-PatentChain.html")
const pdfPath = path.join(__dirname, "VIT-BTech-Thesis-PatentChain.pdf")

const EXPECTED_MERMAID = 8

if (!fs.existsSync(htmlPath)) {
  console.error("Missing:", htmlPath)
  process.exit(1)
}

const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/")

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
})

try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1200, height: 1600, deviceScaleFactor: 1 })

  console.log("Loading HTML…")
  await page.goto(fileUrl, { waitUntil: "networkidle0", timeout: 120000 })

  console.log("Waiting for Mermaid diagrams…")
  await page
    .waitForFunction(
      (n) => document.querySelectorAll(".mermaid svg").length >= n,
      { timeout: 90000 },
      EXPECTED_MERMAID,
    )
    .catch(() => {
      console.warn("Not all Mermaid diagrams rendered in time; proceeding…")
    })

  await new Promise((r) => setTimeout(r, 2000))

  console.log("Generating PDF…")
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: { top: "25mm", bottom: "25mm", left: "38mm", right: "25mm" },
    displayHeaderFooter: false,
  })

  console.log("PDF written:", pdfPath)
} finally {
  await browser.close()
}
