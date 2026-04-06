"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Shield,
  Upload,
  Wallet,
  CheckCircle,
  Loader2,
  Copy,
  ExternalLink,
  FileText,
  Hash,
  Sparkles,
  AlertCircle,
  RefreshCw,
  ImageIcon,
  Clock,
  LinkIcon,
  Search,
  Plus,
  LayoutGrid,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import {
  checkDocumentRegistered,
  connectWallet,
  createProject,
  getCrowdfundingContractAddress,
  getContractAddress,
  getDocumentInfo,
  getWalletAddress,
  isMetaMaskInstalled,
  mintPatentNFT,
  getPatentsByOwner,
  getPatentNFT,
  getPatentNFTContractAddress,
  getMintFee,
  isPatentMinted,
  registerDocument,
  switchNetwork,
  type PatentNFT,
} from "@/lib/web3"
import { uploadToIPFS, validatePatentFile, type IPFSUploadResult } from "@/lib/ipfs"
import { useRouter } from "next/navigation"

// Types
interface NFTMetadata {
  tokenId: bigint
  patent: PatentNFT
}

interface MintFormData {
  title: string
  description: string
  ipfsHash: string
  metadataHash: string
  isTransferable: boolean
}

interface CrowdfundingFormData {
  title: string
  description: string
  category: string
  fundingGoal: string
  durationDays: string
  revenueSharePromise: string
  proofSummary: string
  useOfFunds: string
  supporterTerms: string
}

interface DocumentProof {
  fileName: string
  fileSize: number
  fileHash: string
  timestamp: string
  transactionHash?: string
  blockNumber?: number
  status: "pending" | "confirmed" | "failed"
}

interface NormalizedContentFingerprint {
  normalizedText: string
  normalizedTextHash: string
  normalizedTextPreview: string
  normalizedContentSource: "document-and-summary" | "summary-only"
}

interface PatentIntelligenceRecord {
  tokenId?: string
  patentHash: string
  title: string
  normalizedTextHash?: string
  normalizedText?: string
  normalizedTextPreview?: string
  normalizedContentSource?: string
  versionMode: "new" | "revision"
  versionParentPatentHash?: string
  versionParentTokenId?: string
  versionParentTitle?: string
  versionNotes?: string
  createdAt: string
}

interface SimilarPatentWarning {
  tokenId: bigint
  patent: PatentNFT
  similarity: number
  matchLabel: string
  intelligence?: PatentIntelligenceRecord
}

const PATENT_INTELLIGENCE_STORAGE_KEY = "patentchain-patent-intelligence"

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 2)
}

function normalizeContentString(value: string) {
  return normalizeText(value).join(" ")
}

function scoreSimilarity(title: string, description: string, patent: PatentNFT) {
  const sourceTokens = new Set([...normalizeText(title), ...normalizeText(description)])
  const patentTokens = new Set([...normalizeText(patent.title), ...normalizeText(patent.description || "")])

  if (sourceTokens.size === 0 || patentTokens.size === 0) {
    return 0
  }

  let overlap = 0
  sourceTokens.forEach((token) => {
    if (patentTokens.has(token)) {
      overlap += 1
    }
  })

  return overlap / Math.max(sourceTokens.size, patentTokens.size)
}

function scoreNormalizedTextSimilarity(source: string, candidate: string) {
  const sourceTokens = new Set(source.split(" ").filter(Boolean))
  const candidateTokens = new Set(candidate.split(" ").filter(Boolean))

  if (sourceTokens.size === 0 || candidateTokens.size === 0) {
    return 0
  }

  let overlap = 0
  sourceTokens.forEach((token) => {
    if (candidateTokens.has(token)) {
      overlap += 1
    }
  })

  return overlap / Math.max(sourceTokens.size, candidateTokens.size)
}

async function hashTextContent(value: string) {
  const encoded = new TextEncoder().encode(value)
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return `0x${hashArray.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`
}

async function extractComparableTextFromFile(file: File) {
  const isPlainText =
    file.type.startsWith("text/") || /\.(txt|md|json|csv)$/i.test(file.name)

  if (isPlainText) {
    return (await file.text()).slice(0, 20000)
  }

  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name)
  if (!isPdf) {
    return ""
  }

  const rawPdfText = await file.text()
  const printableWords = rawPdfText
    .replace(/[^\x20-\x7E]+/g, " ")
    .match(/[A-Za-z][A-Za-z0-9-]{2,}/g)

  return printableWords ? printableWords.slice(0, 4000).join(" ") : ""
}

async function buildNormalizedContentFingerprint(
  file: File | null,
  title: string,
  description: string,
): Promise<NormalizedContentFingerprint | null> {
  const extractedText = file ? await extractComparableTextFromFile(file) : ""
  const normalizedText = normalizeContentString([title, description, extractedText].filter(Boolean).join(" "))

  if (!normalizedText) {
    return null
  }

  return {
    normalizedText,
    normalizedTextHash: await hashTextContent(normalizedText),
    normalizedTextPreview: normalizedText.slice(0, 260),
    normalizedContentSource: extractedText ? "document-and-summary" : "summary-only",
  }
}

function getNormalizedSourceLabel(source?: string) {
  if (source === "document-and-summary") {
    return "Built from the draft summary plus rough extractable document text."
  }

  return "Built from the patent title and description summary."
}

export default function MyPatentsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("gallery")
  // ============ Wallet State ============
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState("")
  const [isConnecting, setIsConnecting] = useState(false)

  // ============ NFT Gallery State ============
  const [ownedNFTs, setOwnedNFTs] = useState<NFTMetadata[]>([])
  const [isLoadingNFTs, setIsLoadingNFTs] = useState(false)

  // ============ Mint Form State ============
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileHash, setFileHash] = useState("")
  const [isGeneratingHash, setIsGeneratingHash] = useState(false)
  const [mintForm, setMintForm] = useState<MintFormData>({
    title: "",
    description: "",
    ipfsHash: "",
    metadataHash: "",
    isTransferable: true,
  })
  const [isMinting, setIsMinting] = useState(false)
  const [mintFee, setMintFee] = useState<bigint>(BigInt(0))
  const [isUploadingToIPFS, setIsUploadingToIPFS] = useState(false)
  const [ipfsUploadResult, setIpfsUploadResult] = useState<IPFSUploadResult | null>(null)
  const [crowdfundingOpen, setCrowdfundingOpen] = useState(false)
  const [selectedNFTForCrowdfunding, setSelectedNFTForCrowdfunding] = useState<NFTMetadata | null>(null)
  const [isLaunchingCrowdfunding, setIsLaunchingCrowdfunding] = useState(false)
  const [crowdfundingForm, setCrowdfundingForm] = useState<CrowdfundingFormData>({
    title: "",
    description: "",
    category: "Blockchain",
    fundingGoal: "",
    durationDays: "30",
    revenueSharePromise: "",
    proofSummary: "",
    useOfFunds: "",
    supporterTerms: "",
  })

  // ============ Protect Document State ============
  const [protectionFile, setProtectionFile] = useState<File | null>(null)
  const [isHashingProtection, setIsHashingProtection] = useState(false)
  const [isSubmittingProtection, setIsSubmittingProtection] = useState(false)
  const [protectionProof, setProtectionProof] = useState<DocumentProof | null>(null)

  // ============ Verify Document State ============
  const [verifyFile, setVerifyFile] = useState<File | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [documentProof, setDocumentProof] = useState<DocumentProof | null>(null)
  const [normalizedContentFingerprint, setNormalizedContentFingerprint] = useState<NormalizedContentFingerprint | null>(null)
  const [isAnalyzingContent, setIsAnalyzingContent] = useState(false)
  const [versionDecision, setVersionDecision] = useState<"undecided" | "new" | "revision">("undecided")
  const [selectedVersionParentHash, setSelectedVersionParentHash] = useState("")
  const [versionNotes, setVersionNotes] = useState("")
  const [patentIntelligence, setPatentIntelligence] = useState<Record<string, PatentIntelligenceRecord>>(() => {
    if (typeof window === "undefined") {
      return {}
    }

    try {
      return JSON.parse(window.localStorage.getItem(PATENT_INTELLIGENCE_STORAGE_KEY) ?? "{}")
    } catch (error) {
      console.error("Error loading patent intelligence:", error)
      return {}
    }
  })

  // ============ Effects ============
  useEffect(() => {
    checkWalletConnection()
  }, [])

  useEffect(() => {
    if (walletConnected && walletAddress) {
      loadOwnedNFTs()
      loadMintFee()
    }
  }, [walletConnected, walletAddress])

  useEffect(() => {
    let cancelled = false

    const analyzeContent = async () => {
      if (!selectedFile && !mintForm.title.trim() && !mintForm.description.trim()) {
        setNormalizedContentFingerprint(null)
        return
      }

      setIsAnalyzingContent(true)
      try {
        const fingerprint = await buildNormalizedContentFingerprint(selectedFile, mintForm.title, mintForm.description)
        if (!cancelled) {
          setNormalizedContentFingerprint(fingerprint)
        }
      } catch (error) {
        console.error("Error analyzing patent content:", error)
        if (!cancelled) {
          setNormalizedContentFingerprint(null)
        }
      } finally {
        if (!cancelled) {
          setIsAnalyzingContent(false)
        }
      }
    }

    void analyzeContent()

    return () => {
      cancelled = true
    }
  }, [selectedFile, mintForm.title, mintForm.description])

  useEffect(() => {
    if (!ipfsUploadResult) {
      return
    }

    setIpfsUploadResult(null)
    setMintForm((prev) => ({
      ...prev,
      ipfsHash: "",
      metadataHash: "",
    }))
  }, [mintForm.title, mintForm.description, versionDecision, selectedVersionParentHash, versionNotes])

  const similarPatentWarnings: SimilarPatentWarning[] = ownedNFTs
    .map((nft) => {
      const intelligence = patentIntelligence[nft.patent.patentHash]
      const summarySimilarity = scoreSimilarity(mintForm.title, mintForm.description, nft.patent)
      const normalizedSimilarity = normalizedContentFingerprint
        ? scoreNormalizedTextSimilarity(
            normalizedContentFingerprint.normalizedText,
            intelligence?.normalizedText || normalizeContentString(`${nft.patent.title} ${nft.patent.description || ""}`),
          )
        : 0
      const exactNormalizedMatch = Boolean(
        normalizedContentFingerprint?.normalizedTextHash &&
          intelligence?.normalizedTextHash &&
          normalizedContentFingerprint.normalizedTextHash === intelligence.normalizedTextHash,
      )
      const similarity = exactNormalizedMatch ? 1 : Math.max(summarySimilarity, normalizedSimilarity)

      let matchLabel = "Possible duplicate"
      if (exactNormalizedMatch) {
        matchLabel = "Exact normalized content match"
      } else if (similarity >= 0.55) {
        matchLabel = "Likely revision"
      }

      return {
        tokenId: nft.tokenId,
        patent: nft.patent,
        similarity,
        matchLabel,
        intelligence,
      }
    })
    .filter((entry) => {
      const exactNormalizedMatch =
        normalizedContentFingerprint?.normalizedTextHash &&
        entry.intelligence?.normalizedTextHash &&
        normalizedContentFingerprint.normalizedTextHash === entry.intelligence.normalizedTextHash

      return Boolean(exactNormalizedMatch || entry.similarity >= 0.3) && !nftMatchesCurrentHash(entry.patent, fileHash)
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3)

  const selectedVersionParent =
    ownedNFTs.find((nft) => nft.patent.patentHash === selectedVersionParentHash) ?? null
  const hasExactNormalizedMatch = similarPatentWarnings.some((entry) => entry.matchLabel === "Exact normalized content match")

  const persistPatentIntelligenceRecord = (record: PatentIntelligenceRecord) => {
    setPatentIntelligence((prev) => {
      const next = { ...prev, [record.patentHash]: record }

      if (typeof window !== "undefined") {
        window.localStorage.setItem(PATENT_INTELLIGENCE_STORAGE_KEY, JSON.stringify(next))
      }

      return next
    })
  }

  // ============ Wallet Functions ============
  const checkWalletConnection = async () => {
    try {
      const address = await getWalletAddress()
      if (address) {
        setWalletAddress(address)
        setWalletConnected(true)
      }
    } catch (error) {
      console.error("Error checking wallet connection:", error)
    }
  }

  const handleConnectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      toast({
        title: "MetaMask Not Found",
        description: "Please install MetaMask to use this feature.",
        variant: "destructive",
      })
      return
    }

    setIsConnecting(true)
    try {
      const address = await connectWallet()
      setWalletAddress(address)
      setWalletConnected(true)
      toast({
        title: "Wallet Connected",
        description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
      })
    } catch (error) {
      console.error("Error connecting wallet:", error)
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect wallet",
        variant: "destructive",
      })
    } finally {
      setIsConnecting(false)
    }
  }

  // ============ NFT Gallery Functions ============
  const loadMintFee = async () => {
    try {
      const contractAddress = getPatentNFTContractAddress("sepolia")
      const fee = await getMintFee(contractAddress)
      setMintFee(fee)
    } catch (error) {
      console.error("Error loading mint fee:", error)
    }
  }

  const loadOwnedNFTs = async (silent: boolean = false) => {
    if (!walletAddress) return

    setIsLoadingNFTs(true)
    try {
      const contractAddress = getPatentNFTContractAddress("sepolia")
      const tokenIds = await getPatentsByOwner(walletAddress, contractAddress)

      const nfts: NFTMetadata[] = []
      let skippedCount = 0
      
      for (const tokenId of tokenIds) {
        try {
          const patent = await getPatentNFT(tokenId, contractAddress)
          if (patent) {
            nfts.push({ tokenId, patent })
          } else {
            console.warn(`Token ${tokenId} does not exist (burned)`)
            skippedCount++
          }
        } catch (error) {
          // Token might have been burned or doesn't exist - skip it
          console.warn(`Skipping NFT ${tokenId}:`, error)
          skippedCount++
        }
      }

      setOwnedNFTs(nfts)
      
      // Only show toast if some tokens were skipped and not in silent mode
      if (skippedCount > 0 && !silent) {
        toast({
          title: "Some NFTs Skipped",
          description: `${skippedCount} token(s) could not be loaded (may have been burned).`,
          variant: "default",
        })
      }
    } catch (error) {
      console.error("Error loading NFTs:", error)
      if (!silent) {
        toast({
          title: "Failed to Load NFTs",
          description: error instanceof Error ? error.message : "Could not load your NFTs",
          variant: "destructive",
          })
      }
    } finally {
      setIsLoadingNFTs(false)
    }
  }

  // ============ Mint Functions ============
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setFileHash("")
      setIpfsUploadResult(null)
      setVersionDecision("undecided")
      setSelectedVersionParentHash("")
      setVersionNotes("")
      setMintForm(prev => ({ ...prev, ipfsHash: "", metadataHash: "" }))
    }
  }, [])

  const useProtectionProofForMint = (showToast: boolean = true) => {
    if (!protectionProof) {
      return
    }

    if (protectionFile) {
      setSelectedFile(protectionFile)
    }

    setFileHash(protectionProof.fileHash)
    setIpfsUploadResult(null)
    setMintForm((prev) => ({
      ...prev,
      title: prev.title || protectionProof.fileName.replace(/\.[^/.]+$/, ""),
      ipfsHash: "",
      metadataHash: "",
    }))
    setVersionDecision("undecided")
    setSelectedVersionParentHash("")
    setVersionNotes("")
    setActiveTab("register")

    if (showToast) {
      toast({
        title: "Fingerprint Reused",
        description: "Your protected document fingerprint has been carried into NFT registration.",
      })
    }
  }

  function nftMatchesCurrentHash(patent: PatentNFT, currentHash: string) {
    return Boolean(currentHash) && patent.patentHash.toLowerCase() === `0x${currentHash}`.toLowerCase()
  }

  const generateFileHash = async () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a patent PDF file first.",
        variant: "destructive",
      })
      return
    }

    setIsGeneratingHash(true)
    try {
      const arrayBuffer = await selectedFile.arrayBuffer()
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

      setFileHash(hashHex)
      toast({
        title: "Hash Generated",
        description: "Document hash has been generated successfully.",
      })
    } catch (error) {
      console.error("Error generating hash:", error)
      toast({
        title: "Hash Generation Failed",
        description: "Failed to generate document hash. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingHash(false)
    }
  }

  const handleUploadToIPFS = async () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a patent PDF file first.",
        variant: "destructive",
      })
      return
    }

    const validation = validatePatentFile(selectedFile)
    if (!validation.valid) {
      toast({
        title: "Invalid File",
        description: validation.error,
        variant: "destructive",
      })
      return
    }

    if (!mintForm.title.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a title for your patent before uploading.",
        variant: "destructive",
      })
      return
    }

    if (!normalizedContentFingerprint) {
      toast({
        title: "Content Review Still Loading",
        description: "Wait for the normalized content fingerprint to finish generating before uploading.",
        variant: "destructive",
      })
      return
    }

    if (similarPatentWarnings.length > 0 && versionDecision === "undecided") {
      toast({
        title: "Review Required",
        description: "Choose whether this filing is a new patent record or a revision before uploading to IPFS.",
        variant: "destructive",
      })
      return
    }

    if (hasExactNormalizedMatch && versionDecision !== "revision") {
      toast({
        title: "Revision Required",
        description: "This filing matches a previous normalized content fingerprint. Link it as a revision instead of a new filing.",
        variant: "destructive",
      })
      return
    }

    if (versionDecision === "revision" && !selectedVersionParent) {
      toast({
        title: "Parent Patent Required",
        description: "Select the earlier patent version you want to link this filing to.",
        variant: "destructive",
      })
      return
    }

    setIsUploadingToIPFS(true)
    try {
      const result = await uploadToIPFS(
        selectedFile,
        mintForm.title,
        mintForm.description,
        {
          normalizedTextHash: normalizedContentFingerprint.normalizedTextHash,
          normalizedTextPreview: normalizedContentFingerprint.normalizedTextPreview,
          normalizedContentSource: normalizedContentFingerprint.normalizedContentSource,
          versionMode: versionDecision === "revision" ? "revision" : "new",
          versionParentTokenId: selectedVersionParent?.tokenId.toString(),
          versionParentPatentHash: selectedVersionParent?.patent.patentHash,
          versionParentTitle: selectedVersionParent?.patent.title,
          versionNotes: versionNotes.trim(),
        },
      )
      
      setIpfsUploadResult(result)
      setFileHash(result.documentHash.slice(2))
      setMintForm(prev => ({
        ...prev,
        ipfsHash: result.ipfsHash,
        metadataHash: result.metadataHash,
      }))
      
      toast({
        title: "Upload Successful",
        description: "Your patent has been uploaded to IPFS!",
      })
    } catch (error) {
      console.error("Error uploading to IPFS:", error)
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload to IPFS",
        variant: "destructive",
      })
    } finally {
      setIsUploadingToIPFS(false)
    }
  }

  const handleMintNFT = async () => {
    if (!walletConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first.",
        variant: "destructive",
      })
      return
    }

    if (!fileHash) {
      toast({
        title: "Document Hash Required",
        description: "Please upload a file and generate its hash first.",
        variant: "destructive",
      })
      return
    }

    if (!mintForm.title.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a title for your NFT.",
        variant: "destructive",
      })
      return
    }

    if (!mintForm.ipfsHash.trim()) {
      toast({
        title: "Patent File Hash Required",
        description: "Please upload a file and get its IPFS hash first.",
        variant: "destructive",
      })
      return
    }

    if (!mintForm.metadataHash.trim()) {
      toast({
        title: "Metadata Hash Required",
        description: "Please upload the NFT metadata JSON before minting.",
        variant: "destructive",
      })
      return
    }

    if (!normalizedContentFingerprint) {
      toast({
        title: "Content Review Missing",
        description: "Generate the normalized content fingerprint before minting.",
        variant: "destructive",
      })
      return
    }

    if (similarPatentWarnings.length > 0 && versionDecision === "undecided") {
      toast({
        title: "Review Decision Required",
        description: "Mark this filing as a new record or link it as a revision before minting.",
        variant: "destructive",
      })
      return
    }

    if (hasExactNormalizedMatch && versionDecision !== "revision") {
      toast({
        title: "Revision Required",
        description: "This filing matches an existing normalized content fingerprint and cannot be minted as a brand-new patent record.",
        variant: "destructive",
      })
      return
    }

    if (versionDecision === "revision" && !selectedVersionParent) {
      toast({
        title: "Revision Parent Required",
        description: "Choose the earlier patent that this version belongs to.",
        variant: "destructive",
      })
      return
    }

    if (ipfsUploadResult?.normalizedTextHash && ipfsUploadResult.normalizedTextHash !== normalizedContentFingerprint.normalizedTextHash) {
      toast({
        title: "Metadata Out Of Date",
        description: "Your title, description, or review choice changed after upload. Upload to IPFS again before minting.",
        variant: "destructive",
      })
      return
    }

    setIsMinting(true)
    try {
      const registryContractAddress = getContractAddress("sepolia")
      const isProtected = await checkDocumentRegistered(fileHash, registryContractAddress)

      if (!isProtected) {
        toast({
          title: "Protection Required",
          description: "Protect this document on-chain before minting its NFT.",
          variant: "destructive",
        })
        setIsMinting(false)
        setActiveTab("protect")
        return
      }

      const contractAddress = getPatentNFTContractAddress("sepolia")

      const alreadyMinted = await isPatentMinted(fileHash, contractAddress)
      if (alreadyMinted) {
        toast({
          title: "Already Minted",
          description: "This patent document has already been minted as an NFT.",
          variant: "destructive",
        })
        setIsMinting(false)
        return
      }

      const result = await mintPatentNFT(
        fileHash,
        mintForm.ipfsHash,
        mintForm.metadataHash,
        mintForm.title,
        mintForm.description,
        mintForm.isTransferable,
        walletAddress,
        contractAddress
      )

      toast({
        title: "NFT Minted Successfully",
        description: `Transaction: ${result.txHash.slice(0, 10)}...`,
      })

      const currentPatentHash = fileHash.startsWith("0x") ? fileHash : `0x${fileHash}`
      persistPatentIntelligenceRecord({
        tokenId: result.tokenId?.toString(),
        patentHash: currentPatentHash,
        title: mintForm.title,
        normalizedTextHash: normalizedContentFingerprint.normalizedTextHash,
        normalizedText: normalizedContentFingerprint.normalizedText,
        normalizedTextPreview: normalizedContentFingerprint.normalizedTextPreview,
        normalizedContentSource: normalizedContentFingerprint.normalizedContentSource,
        versionMode: versionDecision === "revision" ? "revision" : "new",
        versionParentPatentHash: selectedVersionParent?.patent.patentHash,
        versionParentTokenId: selectedVersionParent?.tokenId.toString(),
        versionParentTitle: selectedVersionParent?.patent.title,
        versionNotes: versionNotes.trim(),
        createdAt: new Date().toISOString(),
      })

      // Reset form
      setSelectedFile(null)
      setFileHash("")
      setIpfsUploadResult(null)
      setNormalizedContentFingerprint(null)
      setVersionDecision("undecided")
      setSelectedVersionParentHash("")
      setVersionNotes("")
      setMintForm({
        title: "",
        description: "",
        ipfsHash: "",
        metadataHash: "",
        isTransferable: true,
      })

      await loadOwnedNFTs(true) // silent mode - don't show errors for burned tokens
    } catch (error) {
      console.error("Error minting NFT:", error)
      const errMsg = error instanceof Error ? error.message : ""
      if (errMsg.includes("user rejected") || errMsg.includes("denied")) {
        toast({ title: "Minting Cancelled", description: "You rejected the transaction in MetaMask.", variant: "destructive" })
      } else if (errMsg.includes("Patent already minted") || errMsg.includes("already minted")) {
        toast({ title: "Already Minted", description: "This patent has already been minted as an NFT.", variant: "destructive" })
      } else if (errMsg.includes("insufficient funds")) {
        toast({ title: "Insufficient Funds", description: "You don't have enough Sepolia ETH to cover gas fees.", variant: "destructive" })
      } else if (errMsg.includes("Protection Required") || errMsg.includes("not registered")) {
        toast({ title: "Protect First", description: "Register this document on the blockchain before minting.", variant: "destructive" })
      } else {
        toast({ title: "Minting Failed", description: errMsg || "Failed to mint NFT. Try again.", variant: "destructive" })
      }
    } finally {
      setIsMinting(false)
    }
  }

  const openCrowdfundingDialog = (nft: NFTMetadata) => {
    setSelectedNFTForCrowdfunding(nft)
    setCrowdfundingForm({
      title: nft.patent.title,
      description: nft.patent.description || "",
      category: "Blockchain",
      fundingGoal: "",
      durationDays: "30",
      revenueSharePromise: "",
      proofSummary: `Patent NFT minted on-chain. Patent hash: ${nft.patent.patentHash}`,
      useOfFunds: "",
      supporterTerms: "",
    })
    setCrowdfundingOpen(true)
  }

  const handleLaunchCrowdfunding = async () => {
    if (!walletConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first.",
        variant: "destructive",
      })
      return
    }

    if (!selectedNFTForCrowdfunding) {
      toast({
        title: "Patent Not Selected",
        description: "Choose a patent NFT before launching crowdfunding.",
        variant: "destructive",
      })
      return
    }

    if (!crowdfundingForm.title.trim() || !crowdfundingForm.description.trim() || !crowdfundingForm.category.trim()) {
      toast({
        title: "Missing Information",
        description: "Title, description, and category are required.",
        variant: "destructive",
      })
      return
    }

    if (!crowdfundingForm.fundingGoal || Number.parseFloat(crowdfundingForm.fundingGoal) <= 0) {
      toast({
        title: "Invalid Goal",
        description: "Enter a funding goal greater than 0 ETH.",
        variant: "destructive",
      })
      return
    }

    if (!crowdfundingForm.durationDays || Number.parseInt(crowdfundingForm.durationDays, 10) <= 0) {
      toast({
        title: "Invalid Duration",
        description: "Enter a campaign duration greater than 0 days.",
        variant: "destructive",
      })
      return
    }

    setIsLaunchingCrowdfunding(true)
    try {
      const contractAddress = getCrowdfundingContractAddress("sepolia")
      const durationSeconds = Number.parseInt(crowdfundingForm.durationDays, 10) * 24 * 60 * 60

      const result = await createProject(
        crowdfundingForm.title,
        crowdfundingForm.description,
        crowdfundingForm.category,
        crowdfundingForm.fundingGoal,
        durationSeconds,
        selectedNFTForCrowdfunding.patent.patentHash,
        contractAddress
      )

      const projectMetadata = {
        patentHash: selectedNFTForCrowdfunding.patent.patentHash,
        revenueSharePromise: crowdfundingForm.revenueSharePromise.trim(),
        proofSummary: crowdfundingForm.proofSummary.trim(),
        useOfFunds: crowdfundingForm.useOfFunds.trim(),
        supporterTerms: crowdfundingForm.supporterTerms.trim(),
        nftTitle: selectedNFTForCrowdfunding.patent.title,
        ipfsHash: selectedNFTForCrowdfunding.patent.ipfsHash,
        tokenURI: selectedNFTForCrowdfunding.patent.tokenURI,
        createdAt: new Date().toISOString(),
      }

      const existingMetadata =
        typeof window !== "undefined"
          ? JSON.parse(window.localStorage.getItem("patentchain-crowdfunding-metadata") ?? "{}")
          : {}

      const metadataKey = result.projectId?.toString() ?? selectedNFTForCrowdfunding.patent.patentHash
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "patentchain-crowdfunding-metadata",
          JSON.stringify({
            ...existingMetadata,
            [metadataKey]: projectMetadata,
          }),
        )
      }

      toast({
        title: "Crowdfunding Launched",
        description: result.projectId
          ? `Project #${result.projectId.toString()} created successfully.`
          : `Transaction: ${result.txHash.slice(0, 10)}...`,
      })

      setCrowdfundingOpen(false)
      router.push("/crowdfunding")
    } catch (error) {
      console.error("Error launching crowdfunding:", error)
      const errMsg = error instanceof Error ? error.message : ""
      if (errMsg.includes("user rejected") || errMsg.includes("denied")) {
        toast({ title: "Cancelled", description: "You rejected the transaction in MetaMask.", variant: "destructive" })
      } else if (errMsg.includes("insufficient funds")) {
        toast({ title: "Insufficient Funds", description: "You need more Sepolia ETH to cover gas fees.", variant: "destructive" })
      } else {
        toast({
          title: "Launch Failed",
          description: errMsg || "Failed to create crowdfunding project",
          variant: "destructive",
        })
      }
    } finally {
      setIsLaunchingCrowdfunding(false)
    }
  }

  // ============ Protect Document Functions ============
  const handleProtectionFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setProtectionFile(file)
      setProtectionProof(null)
    }
  }, [])

  const generateProtectionHash = async () => {
    if (!protectionFile) {
      toast({
        title: "No File Selected",
        description: "Please select a document to protect.",
        variant: "destructive",
      })
      return
    }

    setIsHashingProtection(true)
    try {
      const arrayBuffer = await protectionFile.arrayBuffer()
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

      setProtectionProof({
        fileName: protectionFile.name,
        fileSize: protectionFile.size,
        fileHash: hashHex,
        timestamp: new Date().toISOString(),
        status: "pending",
      })

      toast({
        title: "Hash Generated",
        description: "Your document fingerprint is ready for blockchain protection.",
      })
    } catch (error) {
      console.error("Error generating protection hash:", error)
      toast({
        title: "Hash Generation Failed",
        description: "Failed to generate document hash. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsHashingProtection(false)
    }
  }

  const submitProtectionToBlockchain = async () => {
    if (!protectionProof || !walletConnected) {
      toast({
        title: "Requirements Not Met",
        description: "Connect your wallet and generate a hash first.",
        variant: "destructive",
      })
      return
    }

    setIsSubmittingProtection(true)
    try {
      // Run similarity check against real patent database before registration
      if (protectionFile) {
        const fileText = await extractComparableTextFromFile(protectionFile)
        if (fileText && fileText.length > 50) {
          try {
            const analyzeRes = await fetch("http://localhost:8000/analyze", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ source: fileText }),
            })
            if (analyzeRes.ok) {
              const analyzeData = await analyzeRes.json()
              const similarPatents: Array<{ similarity_score: number; title?: string }> = analyzeData.similar_patents_found || []
              const topMatch = similarPatents[0]
              if (topMatch && topMatch.similarity_score >= 0.85) {
                toast({
                  title: "Registration Blocked — Too Similar to Existing Patent",
                  description: `Your document is ${Math.round(topMatch.similarity_score * 100)}% similar to "${topMatch.title || "an existing patent"}". This invention may not be novel enough for registration.`,
                  variant: "destructive",
                })
                setIsSubmittingProtection(false)
                return
              }
              if (topMatch && topMatch.similarity_score >= 0.70) {
                toast({
                  title: "High Similarity Warning",
                  description: `${Math.round(topMatch.similarity_score * 100)}% similar to "${topMatch.title || "an existing patent"}". Proceeding with registration but review is recommended.`,
                  variant: "destructive",
                })
              }
            }
          } catch {
            // AI service unavailable — proceed without check
            console.warn("Similarity check unavailable, proceeding with registration")
          }
        }
      }

      await switchNetwork(11155111) // Ensure MetaMask is on Sepolia
      const contractAddress = getContractAddress("sepolia")
      const result = await registerDocument(protectionProof.fileHash, protectionProof.fileName, contractAddress)

      setProtectionProof((prev) =>
        prev
          ? {
              ...prev,
              transactionHash: result.txHash,
              blockNumber: result.blockNumber,
              status: "confirmed",
            }
          : null,
      )

      // Upload to Pinecone so future similarity checks catch this patent
      if (protectionFile) {
        const fileText = await extractComparableTextFromFile(protectionFile)
        if (fileText && fileText.length > 50) {
          try {
            await fetch("http://localhost:8000/register-patent", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: fileText,
                title: protectionProof.fileName,
                file_name: protectionProof.fileName,
                tx_hash: result.txHash,
                wallet_address: walletAddress || "",
              }),
            })
          } catch {
            console.warn("Failed to index patent in vector DB — blockchain record still saved")
          }
        }
      }

      useProtectionProofForMint(false)

      toast({
        title: "Patent Protected on Sepolia",
        description: `Tx: ${result.txHash.slice(0, 18)}... — View on Etherscan`,
      })
    } catch (error) {
      console.error("Error registering document:", error)
      const errMsg = error instanceof Error ? error.message : ""
      if (errMsg.includes("Document already registered")) {
        toast({
          title: "Already Protected",
          description: "This document is already registered on the blockchain. Your IP is secured.",
        })
        setProtectionProof((prev) => (prev ? { ...prev, status: "confirmed" } : null))
      } else if (errMsg.includes("user rejected") || errMsg.includes("ACTION_REJECTED") || errMsg.includes("denied")) {
        toast({
          title: "Transaction Cancelled",
          description: "You rejected the transaction in MetaMask. Try again and click Confirm.",
          variant: "destructive",
        })
        setProtectionProof((prev) => (prev ? { ...prev, status: "pending" } : null))
      } else {
        setProtectionProof((prev) => (prev ? { ...prev, status: "failed" } : null))
        toast({
          title: "Protection Failed",
          description: errMsg || "Failed to register the document hash",
          variant: "destructive",
        })
      }
    } finally {
      setIsSubmittingProtection(false)
    }
  }

  // ============ Verify Document Functions ============
  const handleVerifyFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setVerifyFile(file)
      setDocumentProof(null)
    }
  }, [])

  const verifyDocument = async () => {
    if (!verifyFile) {
      toast({
        title: "No File Selected",
        description: "Please select a document to verify.",
        variant: "destructive",
      })
      return
    }

    setIsVerifying(true)
    try {
      const arrayBuffer = await verifyFile.arrayBuffer()
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

      const registryAddress = getContractAddress("sepolia")
      const isRegistered = await checkDocumentRegistered(hashHex, registryAddress)

      if (!isRegistered) {
        setDocumentProof({
          fileName: verifyFile.name,
          fileSize: verifyFile.size,
          fileHash: hashHex,
          timestamp: new Date().toISOString(),
          status: "failed",
        })
        toast({
          title: "Document Not Found",
          description: "This file hash is not registered on the PatentRegistry contract.",
          variant: "destructive",
        })
        return
      }

      const documentInfo = await getDocumentInfo(hashHex, registryAddress)
      const proof: DocumentProof = {
        fileName: verifyFile.name,
        fileSize: verifyFile.size,
        fileHash: hashHex,
        timestamp: new Date(Number(documentInfo.timestamp) * 1000).toISOString(),
        transactionHash: undefined,
        blockNumber: Number(documentInfo.blockNumber),
        status: "confirmed",
      }

      setDocumentProof(proof)
      toast({
        title: "Document Verified",
        description: `Registered to ${documentInfo.owner.slice(0, 6)}...${documentInfo.owner.slice(-4)}.`,
      })
    } catch (error) {
      console.error("Error verifying document:", error)
      toast({
        title: "Verification Failed",
        description: "Failed to verify document. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsVerifying(false)
    }
  }

  // ============ Utility Functions ============
  const [copiedText, setCopiedText] = useState<string | null>(null)

  const copyToClipboard = async (text: string, label: string = "Text") => {
    if (!text) {
      toast({
        title: "Nothing to Copy",
        description: `The ${label} is empty.`,
        variant: "destructive",
      })
      return
    }

    console.log(`[Copy] Attempting to copy ${label}:`, text.substring(0, 20) + "...")

    // Method 1: Modern Clipboard API
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text)
        setCopiedText(text)
        toast({
          title: "✓ Copied!",
          description: `${label} copied to clipboard.`,
        })
        setTimeout(() => setCopiedText(null), 2000)
        console.log("[Copy] Success using Clipboard API")
        return
      } catch (err) {
        console.error("[Copy] Clipboard API failed:", err)
      }
    }

    // Method 2: Fallback using textarea
    try {
      const textArea = document.createElement("textarea")
      textArea.value = text
      textArea.style.cssText = `
        position: fixed;
        top: -9999px;
        left: -9999px;
        opacity: 0;
      `
      document.body.appendChild(textArea)
      
      // For mobile devices
      const range = document.createRange()
      range.selectNodeContents(textArea)
      
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
      }
      
      textArea.select()
      textArea.setSelectionRange(0, text.length)
      
      const successful = document.execCommand("copy")
      document.body.removeChild(textArea)
      
      if (successful) {
        setCopiedText(text)
        toast({
          title: "✓ Copied!",
          description: `${label} copied to clipboard.`,
        })
        setTimeout(() => setCopiedText(null), 2000)
        console.log("[Copy] Success using textarea fallback")
        return
      }
    } catch (err) {
      console.error("[Copy] Textarea fallback failed:", err)
    }

    // Method 3: Show text in prompt for manual copy
    console.log("[Copy] All methods failed, showing prompt")
    toast({
      title: "Copy Failed",
      description: "Opening text for manual copy...",
      variant: "destructive",
    })
    
    // Show the text in a modal-like way
    window.prompt(`Copy this ${label} (Ctrl+C):`, text)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleString()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Header Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-card">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground mb-4">
            My Patents
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Protect your documents on-chain, mint patent NFTs, manage your collection, and verify authenticity in one place.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Wallet Connection Banner */}
          <Card className="mb-8 border-border">
            <CardContent className="pt-6">
              {walletConnected ? (
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">Wallet Connected</p>
                      <p className="text-sm text-muted-foreground font-mono">{walletAddress}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    Connected
                  </Badge>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Wallet className="h-5 w-5 text-muted-foreground" />
                    <p className="text-muted-foreground">Connect your wallet to manage patents</p>
                  </div>
                  <Button onClick={handleConnectWallet} disabled={isConnecting}>
                    {isConnecting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Wallet className="mr-2 h-4 w-4" />
                        Connect Wallet
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="grid w-full grid-cols-4 lg:w-[680px] mx-auto">
              <TabsTrigger value="gallery" className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" />
                My NFTs
              </TabsTrigger>
              <TabsTrigger value="register" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Register
              </TabsTrigger>
              <TabsTrigger value="protect" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Protect
              </TabsTrigger>
              <TabsTrigger value="verify" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Verify
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: My NFTs Gallery */}
            <TabsContent value="gallery" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">My Patent NFTs</h2>
                <Button variant="outline" onClick={loadOwnedNFTs} disabled={isLoadingNFTs}>
                  {isLoadingNFTs ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  <span className="ml-2">Refresh</span>
                </Button>
              </div>

              {!walletConnected ? (
                <Card className="p-12 text-center">
                  <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Connect Your Wallet</h3>
                  <p className="text-muted-foreground">Connect your wallet to view your patent NFTs.</p>
                </Card>
              ) : isLoadingNFTs ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : ownedNFTs.length === 0 ? (
                <Card className="p-12 text-center">
                  <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Patents Found</h3>
                  <p className="text-muted-foreground mb-4">You don&apos;t have any patent NFTs yet.</p>
                  <Button onClick={() => document.querySelector('[value="register"]')?.dispatchEvent(new Event('click'))}>
                    <Plus className="mr-2 h-4 w-4" />
                    Register Your First Patent
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ownedNFTs.map((nft) => (
                    <Card key={nft.tokenId.toString()} className="overflow-hidden">
                      <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{nft.patent.title}</CardTitle>
                            <CardDescription>Token ID: {nft.tokenId.toString()}</CardDescription>
                          </div>
                          <Badge variant={nft.patent.isTransferable ? "default" : "secondary"}>
                            {nft.patent.isTransferable ? "Transferable" : "Non-Transferable"}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-4">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {nft.patent.description}
                        </p>
                        
                        <Separator />
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Inventor:</span>
                            <code className="text-xs">{nft.patent.inventor.slice(0, 8)}...{nft.patent.inventor.slice(-6)}</code>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Minted:</span>
                            <span>{formatDate(nft.patent.mintDate)}</span>
                          </div>
                        </div>

                        {patentIntelligence[nft.patent.patentHash] && (
                          <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm space-y-1">
                            <p className="font-medium text-foreground">
                              {patentIntelligence[nft.patent.patentHash].versionMode === "revision"
                                ? "Revision Linked"
                                : "Original Filing"}
                            </p>
                            {patentIntelligence[nft.patent.patentHash].versionParentTitle && (
                              <p className="text-muted-foreground">
                                Parent: {patentIntelligence[nft.patent.patentHash].versionParentTitle}
                              </p>
                            )}
                            {patentIntelligence[nft.patent.patentHash].normalizedTextHash && (
                              <p className="font-mono text-xs text-muted-foreground break-all">
                                {patentIntelligence[nft.patent.patentHash].normalizedTextHash}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            disabled={!nft.patent.ipfsHash}
                            onClick={() => nft.patent.ipfsHash && window.open(`https://gateway.pinata.cloud/ipfs/${nft.patent.ipfsHash}`, '_blank')}
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            View File
                          </Button>
                          <Button 
                            variant={copiedText === nft.patent.patentHash ? "default" : "outline"} 
                            size="sm" 
                            className="flex-1 transition-all"
                            onClick={() => copyToClipboard(nft.patent.patentHash, "Hash")}
                          >
                            {copiedText === nft.patent.patentHash ? (
                              <CheckCircle className="h-3 w-3 mr-1" />
                            ) : (
                              <Copy className="h-3 w-3 mr-1" />
                            )}
                            Copy Patent Fingerprint
                          </Button>
                        </div>
                        <Button className="w-full" size="sm" onClick={() => openCrowdfundingDialog(nft)}>
                          <Sparkles className="h-3 w-3 mr-1" />
                          Launch Crowdfunding
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Tab 2: Register Patent */}
            <TabsContent value="register" className="space-y-6">
              <div className="max-w-2xl mx-auto">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      Register New Patent NFT
                    </CardTitle>
                    <CardDescription>
                      Review near-duplicates, upload your patent document to IPFS, and mint it as an NFT on the blockchain.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {protectionProof?.status === "confirmed" && (
                      <>
                        <Alert className="bg-primary/5 border-primary/20">
                          <Shield className="h-4 w-4 text-primary" />
                          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <span>
                              Reusing the protected document fingerprint from the `Protect` tab. Upload the same file to IPFS and mint the NFT with the same proof.
                            </span>
                            <Button variant="outline" size="sm" onClick={() => useProtectionProofForMint()}>
                              Use Protected Fingerprint
                            </Button>
                          </AlertDescription>
                        </Alert>
                        <Separator />
                      </>
                    )}

                    {protectionProof?.status !== "confirmed" && (
                      <>
                        <Alert>
                          <Shield className="h-4 w-4" />
                          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <span>
                              NFT minting now requires prior document protection. Protect the fingerprint on-chain first, then come back here to upload the file and metadata.
                            </span>
                            <Button variant="outline" size="sm" onClick={() => setActiveTab("protect")}>
                              Go To Protect
                            </Button>
                          </AlertDescription>
                        </Alert>
                        <Separator />
                      </>
                    )}

                    <Alert className="bg-amber-500/5 border-amber-500/20">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                      <AlertDescription>
                        This protects the exact document fingerprint, not the invention idea by itself. If someone edits the PDF enough to create a new fingerprint, that new version can still be uploaded unless you also track versions and review similar submissions.
                      </AlertDescription>
                    </Alert>

                    {/* File Upload */}
                    <div className="space-y-2">
                      <Label htmlFor="patent-file">Patent Document (PDF)</Label>
                      <Input
                        id="patent-file"
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="bg-background"
                      />
                      <p className="text-sm text-muted-foreground">
                        Upload your patent PDF file. Max 50MB.
                      </p>
                    </div>

                    {selectedFile && (
                      <div className="p-4 bg-muted rounded-lg flex items-center gap-3">
                        <FileText className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="font-medium">{selectedFile.name}</p>
                          <p className="text-sm text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={generateFileHash}
                          disabled={isGeneratingHash}
                        >
                          {isGeneratingHash ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Hash className="h-4 w-4" />
                          )}
                          <span className="ml-2">Generate Hash</span>
                        </Button>
                      </div>
                    )}

                    {fileHash && (
                      <Alert className="bg-primary/5 border-primary/20">
                        <Hash className="h-4 w-4 text-primary" />
                        <AlertDescription className="font-mono text-xs break-all">
                          {fileHash}
                        </AlertDescription>
                      </Alert>
                    )}

                    {isAnalyzingContent ? (
                      <Alert>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <AlertDescription>
                          Generating normalized content fingerprint for duplicate-review checks...
                        </AlertDescription>
                      </Alert>
                    ) : normalizedContentFingerprint ? (
                      <Alert className="bg-primary/5 border-primary/20">
                        <Hash className="h-4 w-4 text-primary" />
                        <AlertDescription className="space-y-2">
                          <p className="font-medium text-foreground">Normalized Content Fingerprint</p>
                          <code className="block break-all rounded bg-background p-2 text-xs">
                            {normalizedContentFingerprint.normalizedTextHash}
                          </code>
                          <p className="text-xs text-muted-foreground">
                            {getNormalizedSourceLabel(normalizedContentFingerprint.normalizedContentSource)}
                          </p>
                        </AlertDescription>
                      </Alert>
                    ) : null}

                    <Separator />

                    {/* Patent Details */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Patent Title *</Label>
                        <Input
                          id="title"
                          value={mintForm.title}
                          onChange={(e) => setMintForm(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter patent title"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={mintForm.description}
                          onChange={(e) => setMintForm(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe your invention..."
                          rows={4}
                        />
                      </div>

                      {similarPatentWarnings.length > 0 && (
                        <Alert className="bg-amber-500/5 border-amber-500/20">
                          <AlertCircle className="h-4 w-4 text-amber-500" />
                          <AlertDescription className="space-y-2">
                            <p className="font-medium text-foreground">
                              Possible similar invention records found
                            </p>
                            <p className="text-sm text-muted-foreground">
                              This is a lightweight title/description warning to catch near-duplicates or revised versions. It is not a legal determination.
                            </p>
                            <div className="space-y-1 text-sm">
                              {similarPatentWarnings.map((entry) => (
                                <div key={entry.tokenId.toString()} className="flex items-center justify-between gap-3 rounded-md border border-border bg-background/60 px-3 py-2">
                                  <div className="min-w-0">
                                    <p className="truncate font-medium text-foreground">{entry.patent.title}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {entry.matchLabel}
                                    </p>
                                  </div>
                                  <Badge variant="outline">
                                    {Math.round(entry.similarity * 100)}% overlap
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </AlertDescription>
                        </Alert>
                      )}

                      {similarPatentWarnings.length > 0 && (
                        <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
                          <div>
                            <p className="font-medium text-foreground">Version Review Decision</p>
                            <p className="text-sm text-muted-foreground">
                              Choose whether this filing is a brand-new record or a revision of an earlier patent.
                            </p>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <Button
                              type="button"
                              variant={versionDecision === "new" ? "default" : "outline"}
                              onClick={() => {
                                setVersionDecision("new")
                                setSelectedVersionParentHash("")
                              }}
                            >
                              Treat As New Filing
                            </Button>
                            <Button
                              type="button"
                              variant={versionDecision === "revision" ? "default" : "outline"}
                              onClick={() => setVersionDecision("revision")}
                            >
                              Link As Revision
                            </Button>
                          </div>

                          {versionDecision === "revision" && (
                            <div className="space-y-3">
                              <div className="space-y-2">
                                <Label>Select Previous Patent Version</Label>
                                <div className="space-y-2">
                                  {similarPatentWarnings.map((entry) => (
                                    <Button
                                      key={entry.tokenId.toString()}
                                      type="button"
                                      variant={selectedVersionParentHash === entry.patent.patentHash ? "default" : "outline"}
                                      className="w-full justify-between"
                                      onClick={() => setSelectedVersionParentHash(entry.patent.patentHash)}
                                    >
                                      <span className="truncate text-left">
                                        Token #{entry.tokenId.toString()} {entry.patent.title}
                                      </span>
                                      <span className="ml-3 text-xs opacity-80">{entry.matchLabel}</span>
                                    </Button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="version-notes">Version Notes</Label>
                                <Textarea
                                  id="version-notes"
                                  rows={3}
                                  value={versionNotes}
                                  onChange={(e) => setVersionNotes(e.target.value)}
                                  placeholder="Describe what changed in this revision: claims refined, prototype updated, added diagrams, narrower scope, and so on."
                                />
                              </div>
                            </div>
                          )}

                          {versionDecision === "undecided" && (
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                              Review is required before upload or minting because this filing looks similar to an existing record.
                            </p>
                          )}
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="ipfs-hash">Patent File IPFS Hash *</Label>
                        <div className="flex gap-2">
                          <Input
                            id="ipfs-hash"
                            value={mintForm.ipfsHash}
                            onChange={(e) => setMintForm(prev => ({ ...prev, ipfsHash: e.target.value }))}
                            placeholder="Qm..."
                            className="flex-1"
                          />
                          <Button 
                            variant="outline" 
                            onClick={handleUploadToIPFS}
                            disabled={isUploadingToIPFS || !selectedFile}
                          >
                            {isUploadingToIPFS ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            <span className="ml-2">Upload</span>
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          This points to the actual patent document or asset stored on IPFS.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="metadata-hash">NFT Metadata IPFS Hash *</Label>
                        <Input
                          id="metadata-hash"
                          value={mintForm.metadataHash}
                          onChange={(e) => setMintForm(prev => ({ ...prev, metadataHash: e.target.value }))}
                          placeholder="Qm... metadata JSON hash"
                        />
                        <p className="text-xs text-muted-foreground">
                          This points to the NFT metadata JSON that references the patent file and proof details.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="transferable"
                          checked={mintForm.isTransferable}
                          onChange={(e) => setMintForm(prev => ({ ...prev, isTransferable: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <Label htmlFor="transferable" className="text-sm cursor-pointer">
                          Allow transfer of this NFT
                        </Label>
                      </div>
                    </div>

                    <Separator />

                    {/* Mint Button */}
                    <Button 
                      onClick={handleMintNFT} 
                      disabled={isMinting || !walletConnected || !fileHash || !mintForm.title || !mintForm.ipfsHash || !mintForm.metadataHash}
                      className="w-full"
                      size="lg"
                    >
                      {isMinting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Minting...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Mint Patent NFT
                        </>
                      )}
                    </Button>

                    {!walletConnected && (
                      <p className="text-sm text-center text-muted-foreground">
                        Connect your wallet to mint NFTs
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Tab 3: Protect Document */}
            <TabsContent value="protect" className="space-y-6">
              <div className="max-w-3xl mx-auto">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      Protect Patent Document
                    </CardTitle>
                    <CardDescription>
                      Generate a SHA-256 hash and register it on the blockchain for immutable proof of existence.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Alert className="bg-amber-500/5 border-amber-500/20">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                      <AlertDescription>
                        Your document is SHA-256 hashed and registered on the Sepolia blockchain — creating an immutable, timestamped proof of existence. Before registration, AI-powered similarity search screens your invention against thousands of real patents to ensure novelty. Once registered, the record is permanent and publicly verifiable on Etherscan.
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <Label htmlFor="protect-file">Select Patent Document</Label>
                      <Input
                        id="protect-file"
                        type="file"
                        onChange={handleProtectionFileUpload}
                        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                        className="bg-background"
                      />
                      <p className="text-sm text-muted-foreground">
                        Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG
                      </p>
                    </div>

                    {protectionFile && (
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-primary" />
                          <div className="flex-1">
                            <p className="font-medium">{protectionFile.name}</p>
                            <p className="text-sm text-muted-foreground">{formatFileSize(protectionFile.size)}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button onClick={generateProtectionHash} disabled={!protectionFile || isHashingProtection}>
                        {isHashingProtection ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating Hash...
                          </>
                        ) : (
                          <>
                            <Hash className="mr-2 h-4 w-4" />
                            Generate Hash
                          </>
                        )}
                      </Button>

                      <Button
                        onClick={submitProtectionToBlockchain}
                        disabled={!walletConnected || !protectionProof || protectionProof.status !== "pending" || isSubmittingProtection}
                        variant="secondary"
                      >
                        {isSubmittingProtection ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <LinkIcon className="mr-2 h-4 w-4" />
                            Submit to Blockchain
                          </>
                        )}
                      </Button>
                    </div>

                    {!walletConnected && (
                      <Alert>
                        <Wallet className="h-4 w-4" />
                        <AlertDescription>Connect your wallet from the banner above before submitting on-chain.</AlertDescription>
                      </Alert>
                    )}

                    {protectionProof && (
                      <div className="space-y-4">
                        <Separator />
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <Label className="text-muted-foreground">Document Name</Label>
                              <p>{protectionProof.fileName}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">Status</Label>
                              <div className="flex items-center gap-2 mt-1">
                                {protectionProof.status === "pending" && <Clock className="h-4 w-4 text-yellow-500" />}
                                {protectionProof.status === "confirmed" && <CheckCircle className="h-4 w-4 text-green-500" />}
                                {protectionProof.status === "failed" && <AlertCircle className="h-4 w-4 text-destructive" />}
                                <Badge variant={protectionProof.status === "confirmed" ? "default" : "secondary"}>
                                  {protectionProof.status.charAt(0).toUpperCase() + protectionProof.status.slice(1)}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <div>
                            <Label className="text-xs">Document Fingerprint</Label>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="flex-1 bg-background p-2 rounded text-xs break-all">
                                {protectionProof.fileHash}
                              </code>
                              <Button size="icon" variant="outline" onClick={() => copyToClipboard(protectionProof.fileHash, "Hash")}>
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {protectionProof.transactionHash && (
                            <div>
                              <Label className="text-xs">Blockchain Receipt</Label>
                              <div className="flex items-center gap-2 mt-1">
                                <code className="flex-1 bg-background p-2 rounded text-xs break-all">
                                  {protectionProof.transactionHash}
                                </code>
                                <Button size="icon" variant="outline" onClick={() => copyToClipboard(protectionProof.transactionHash!, "Transaction Hash")}>
                                  <Copy className="h-3 w-3" />
                                </Button>
                                <a
                                  href={`https://sepolia.etherscan.io/tx/${protectionProof.transactionHash}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-input bg-background hover:bg-accent"
                                  title="View on Etherscan"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                                </a>
                              </div>
                              <a
                                href={`https://sepolia.etherscan.io/tx/${protectionProof.transactionHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-primary hover:underline mt-1 inline-block"
                              >
                                View on Sepolia Etherscan →
                              </a>
                            </div>
                          )}

                          {protectionProof.blockNumber && (
                            <div className="text-sm">
                              <Label className="text-muted-foreground">Recorded In Block</Label>
                              <p>{protectionProof.blockNumber.toLocaleString()}</p>
                            </div>
                          )}

                          {protectionProof.status === "confirmed" && (
                            <Button variant="outline" onClick={() => useProtectionProofForMint()}>
                              <Sparkles className="mr-2 h-4 w-4" />
                              Continue To NFT Registration
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Tab 4: Verify Document */}
            <TabsContent value="verify" className="space-y-6">
              <div className="max-w-2xl mx-auto">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="h-5 w-5 text-primary" />
                      Verify Document Authenticity
                    </CardTitle>
                    <CardDescription>
                      Upload a document to verify its blockchain registration and generate a cryptographic hash.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="verify-file">Select Document</Label>
                      <Input
                        id="verify-file"
                        type="file"
                        onChange={handleVerifyFileUpload}
                        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                        className="bg-background"
                      />
                      <p className="text-sm text-muted-foreground">
                        Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG
                      </p>
                    </div>

                    {verifyFile && (
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-primary" />
                          <div className="flex-1">
                            <p className="font-medium">{verifyFile.name}</p>
                            <p className="text-sm text-muted-foreground">{formatFileSize(verifyFile.size)}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <Button 
                      onClick={verifyDocument} 
                      disabled={!verifyFile || isVerifying}
                      className="w-full"
                    >
                      {isVerifying ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <Search className="mr-2 h-4 w-4" />
                          Verify Document
                        </>
                      )}
                    </Button>

                    {documentProof && (
                      <div className="space-y-4">
                        <Separator />
                        <div
                          className={`rounded-lg border p-4 space-y-3 ${
                            documentProof.status === "confirmed"
                              ? "bg-primary/5 border-primary/20"
                              : "bg-destructive/5 border-destructive/20"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <CheckCircle
                              className={`h-5 w-5 ${
                                documentProof.status === "confirmed" ? "text-primary" : "text-destructive"
                              }`}
                            />
                            <span className="font-medium">
                              {documentProof.status === "confirmed" ? "Verification Complete" : "Not Registered"}
                            </span>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">File:</span>
                              <span className="font-medium">{documentProof.fileName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Size:</span>
                              <span>{formatFileSize(documentProof.fileSize)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Timestamp:</span>
                              <span>{new Date(documentProof.timestamp).toLocaleString()}</span>
                            </div>
                            {documentProof.blockNumber && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Block:</span>
                                <span>{documentProof.blockNumber.toLocaleString()}</span>
                              </div>
                            )}
                          </div>

                          <div className="pt-2">
                            <Label className="text-xs">Document Fingerprint</Label>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="flex-1 bg-background p-2 rounded text-xs break-all">
                                {documentProof.fileHash}
                              </code>
                              <Button 
                                size="icon" 
                                variant={copiedText === documentProof.fileHash ? "default" : "outline"}
                                onClick={() => copyToClipboard(documentProof.fileHash, "Hash")}
                                className="transition-all"
                              >
                                {copiedText === documentProof.fileHash ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Dialog open={crowdfundingOpen} onOpenChange={setCrowdfundingOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Launch Crowdfunding</DialogTitle>
            <DialogDescription>
              Turn this patent NFT into a live funding campaign.
            </DialogDescription>
          </DialogHeader>

          {selectedNFTForCrowdfunding && (
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
                <p className="font-medium">{selectedNFTForCrowdfunding.patent.title}</p>
                <p className="text-muted-foreground font-mono text-xs mt-1 break-all">
                  {selectedNFTForCrowdfunding.patent.patentHash}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-title">Project Title</Label>
                <Input
                  id="crowdfunding-title"
                  value={crowdfundingForm.title}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-description">Description</Label>
                <Textarea
                  id="crowdfunding-description"
                  rows={4}
                  value={crowdfundingForm.description}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-category">Category</Label>
                <Input
                  id="crowdfunding-category"
                  value={crowdfundingForm.category}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, category: e.target.value }))}
                  placeholder="AI, Blockchain, Robotics..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-revenue-share">Revenue-Share Promise (Optional)</Label>
                <Textarea
                  id="crowdfunding-revenue-share"
                  rows={3}
                  value={crowdfundingForm.revenueSharePromise}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, revenueSharePromise: e.target.value }))}
                  placeholder="Example: Supporters at this tier will be eligible for 5% of future licensing revenue via an off-chain legal agreement."
                />
                <p className="text-xs text-muted-foreground">
                  This is displayed as a creator promise in the UI only. It is not enforced on-chain yet.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-proof-summary">Proof Summary</Label>
                <Textarea
                  id="crowdfunding-proof-summary"
                  rows={3}
                  value={crowdfundingForm.proofSummary}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, proofSummary: e.target.value }))}
                  placeholder="Explain what proof exists: NFT minted, document hash registered, prototype built, demo available, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-use-of-funds">Use of Funds</Label>
                <Textarea
                  id="crowdfunding-use-of-funds"
                  rows={3}
                  value={crowdfundingForm.useOfFunds}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, useOfFunds: e.target.value }))}
                  placeholder="Example: 40% prototype, 35% legal filing, 25% testing and manufacturing prep."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="crowdfunding-supporter-terms">Supporter Agreement / Terms</Label>
                <Textarea
                  id="crowdfunding-supporter-terms"
                  rows={4}
                  value={crowdfundingForm.supporterTerms}
                  onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, supporterTerms: e.target.value }))}
                  placeholder="Example: Contributions are non-equity support unless a separate signed agreement is executed. Backers receive updates and any off-chain licensing or revenue-sharing rights only through that separate agreement."
                />
                <p className="text-xs text-muted-foreground">
                  Tell contributors what they are and are not receiving before they fund. These terms are shown in the UI and are not enforced by the smart contract.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="crowdfunding-goal">Funding Goal (ETH)</Label>
                  <Input
                    id="crowdfunding-goal"
                    type="number"
                    min="0"
                    step="0.01"
                    value={crowdfundingForm.fundingGoal}
                    onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, fundingGoal: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="crowdfunding-duration">Duration (Days)</Label>
                  <Input
                    id="crowdfunding-duration"
                    type="number"
                    min="1"
                    step="1"
                    value={crowdfundingForm.durationDays}
                    onChange={(e) => setCrowdfundingForm((prev) => ({ ...prev, durationDays: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" onClick={() => setCrowdfundingOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleLaunchCrowdfunding} disabled={isLaunchingCrowdfunding}>
                  {isLaunchingCrowdfunding ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Launching...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Create Campaign
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  )
}
