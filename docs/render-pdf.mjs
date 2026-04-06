/**
 * Renders PatentChain-Full-Documentation.html to PDF using headless Chrome (Puppeteer).
 * Requires: npm install in docs/ (puppeteer downloads Chromium on first install).
 */
import puppeteer from "puppeteer"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const htmlPath = path.join(__dirname, "PatentChain-Full-Documentation.html")
const pdfPath = path.join(__dirname, "PatentChain-Full-Documentation.pdf")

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

  await page.goto(fileUrl, { waitUntil: "networkidle0", timeout: 120000 })

  await page
    .waitForFunction(
      (n) => document.querySelectorAll(".mermaid svg").length >= n,
      { timeout: 90000 },
      EXPECTED_MERMAID,
    )
    .catch(() => {
      console.warn("Not all Mermaid diagrams rendered in time; extra wait…")
    })

  await new Promise((r) => setTimeout(r, 1500))

  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: { top: "14mm", bottom: "14mm", left: "12mm", right: "12mm" },
    displayHeaderFooter: false,
  })

  console.log("Wrote PDF:", pdfPath)
} finally {
  await browser.close()
}
