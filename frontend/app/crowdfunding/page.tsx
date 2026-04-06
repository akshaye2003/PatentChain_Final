"use client"

import { useEffect, useState } from "react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  TrendingUp,
  Users,
  Clock,
  Target,
  Wallet,
  Shield,
  CheckCircle,
  Loader2,
  RefreshCw,
  Coins,
  Sparkles,
  ExternalLink,
  Copy,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import {
  connectWallet,
  contributeToProject,
  getCrowdfundingContractAddress,
  getProject,
  getProjectContributors,
  getTotalProjects,
  getUserContribution,
  getWalletAddress,
  isMetaMaskInstalled,
} from "@/lib/web3"
import { ethers } from "ethers"

interface ProjectCardData {
  id: bigint
  title: string
  description: string
  category: string
  fundingGoal: bigint
  amountRaised: bigint
  deadline: bigint
  creator: string
  patentHash: string
  status: string
  fundsWithdrawn: boolean
  backers: number
  userContribution: bigint
  revenueSharePromise?: string
  proofSummary?: string
  useOfFunds?: string
  supporterTerms?: string
  ipfsHash?: string
  tokenURI?: string
}

export default function CrowdfundingPage() {
  const [projects, setProjects] = useState<ProjectCardData[]>([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState("")
  const [isConnecting, setIsConnecting] = useState(false)
  const [isLoadingProjects, setIsLoadingProjects] = useState(false)
  const [contributionAmount, setContributionAmount] = useState("")
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [isContributing, setIsContributing] = useState(false)

  useEffect(() => {
    checkWalletConnection()
  }, [])

  useEffect(() => {
    loadProjects(true)
  }, [walletAddress])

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
        description: "Please install MetaMask to use crowdfunding features.",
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

  const loadProjects = async (silent: boolean = false) => {
    setIsLoadingProjects(true)
    try {
      const contractAddress = getCrowdfundingContractAddress()
      const totalProjects = await getTotalProjects(contractAddress)
      const projectMetadata =
        typeof window !== "undefined"
          ? JSON.parse(window.localStorage.getItem("patentchain-crowdfunding-metadata") ?? "{}")
          : {}
      const loadedProjects: ProjectCardData[] = []

      for (let i = Number(totalProjects); i >= 1; i -= 1) {
        try {
          const project = await getProject(i, contractAddress)
          const contributors = await getProjectContributors(i, contractAddress)
          const userContribution =
            walletAddress && walletConnected
              ? await getUserContribution(i, walletAddress, contractAddress)
              : 0n

          const metadata = projectMetadata[i.toString()] ?? projectMetadata[project.patentHash] ?? {}

          loadedProjects.push({
            ...project,
            backers: contributors.length,
            userContribution,
            revenueSharePromise: metadata.revenueSharePromise,
            proofSummary: metadata.proofSummary,
            useOfFunds: metadata.useOfFunds,
            supporterTerms: metadata.supporterTerms,
            ipfsHash: metadata.ipfsHash,
            tokenURI: metadata.tokenURI,
          })
        } catch (error) {
          console.warn(`Skipping crowdfunding project ${i}:`, error)
        }
      }

      setProjects(loadedProjects)

      if (!silent) {
        toast({
          title: "Projects Refreshed",
          description: `Loaded ${loadedProjects.length} crowdfunding project${loadedProjects.length === 1 ? "" : "s"}.`,
        })
      }
    } catch (error) {
      console.error("Error loading projects:", error)
      toast({
        title: "Failed to Load Projects",
        description: error instanceof Error ? error.message : "Could not load crowdfunding projects",
        variant: "destructive",
      })
    } finally {
      setIsLoadingProjects(false)
    }
  }

  const handleContribute = async (projectId: bigint) => {
    if (!walletConnected) {
      toast({
        title: "Wallet Required",
        description: "Please connect your wallet to contribute.",
        variant: "destructive",
      })
      return
    }

    if (!contributionAmount || Number.parseFloat(contributionAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid ETH amount.",
        variant: "destructive",
      })
      return
    }

    setIsContributing(true)
    try {
      const contractAddress = getCrowdfundingContractAddress()
      const result = await contributeToProject(projectId, contributionAmount, contractAddress)

      toast({
        title: "Contribution Successful",
        description: `Transaction: ${result.txHash.slice(0, 10)}...`,
      })

      setContributionAmount("")
      setActiveProjectId(null)
      await loadProjects(true)
    } catch (error) {
      console.error("Error contributing:", error)
      toast({
        title: "Contribution Failed",
        description: error instanceof Error ? error.message : "Failed to process contribution",
        variant: "destructive",
      })
    } finally {
      setIsContributing(false)
    }
  }

  const formatEth = (amount: bigint) => `${Number.parseFloat(ethers.formatEther(amount)).toFixed(3)} ETH`

  const normalizeIpfsUrl = (value?: string) => {
    if (!value) return ""
    if (value.startsWith("ipfs://")) {
      return `https://gateway.pinata.cloud/ipfs/${value.replace("ipfs://", "")}`
    }
    return value
  }

  const getPatentFileUrl = (project: ProjectCardData) =>
    project.ipfsHash ? `https://gateway.pinata.cloud/ipfs/${project.ipfsHash}` : ""

  const copyPatentHash = async (patentHash: string) => {
    try {
      await navigator.clipboard.writeText(patentHash)
      toast({
        title: "Patent Hash Copied",
        description: "The on-chain patent hash has been copied to your clipboard.",
      })
    } catch (error) {
      console.error("Error copying patent hash:", error)
      toast({
        title: "Copy Failed",
        description: "Could not copy the patent hash.",
        variant: "destructive",
      })
    }
  }

  const getProgressPercentage = (current: bigint, goal: bigint) => {
    if (goal === 0n) return 0
    return Math.min((Number(current) / Number(goal)) * 100, 100)
  }

  const getDaysLeft = (deadline: bigint) => {
    const secondsLeft = Number(deadline) - Math.floor(Date.now() / 1000)
    return Math.max(Math.ceil(secondsLeft / (60 * 60 * 24)), 0)
  }

  const getStatusBadge = (project: ProjectCardData) => {
    if (project.status === "Successful") {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Funded
        </Badge>
      )
    }

    if (project.status === "Failed") {
      return <Badge variant="destructive">Failed</Badge>
    }

    return (
      <Badge variant="secondary">
        <Clock className="h-3 w-3 mr-1" />
        Active
      </Badge>
    )
  }

  const categories = ["all", ...Array.from(new Set(projects.map((project) => project.category).filter(Boolean)))]
  const filteredProjects =
    selectedCategory === "all" ? projects : projects.filter((project) => project.category === selectedCategory)

  const totalRaised = projects.reduce((sum, project) => sum + project.amountRaised, 0n)
  const totalBackers = projects.reduce((sum, project) => sum + project.backers, 0)
  const fundedCount = projects.filter((project) => project.status === "Successful").length

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-card">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground mb-4">Patent Crowdfunding</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Launch campaigns from your patent NFTs and fund real blockchain-backed innovation projects.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {walletConnected ? (
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <CheckCircle className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Wallet Connected</p>
                  <p className="text-sm text-muted-foreground font-mono">{walletAddress}</p>
                </div>
              </div>
            ) : (
              <Button onClick={handleConnectWallet} size="lg" disabled={isConnecting}>
                {isConnecting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Wallet className="mr-2 h-5 w-5" />
                    Connect Wallet
                  </>
                )}
              </Button>
            )}

            <Button variant="outline" onClick={() => loadProjects()} disabled={isLoadingProjects}>
              {isLoadingProjects ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Refresh Projects
            </Button>
          </div>
        </div>
      </section>

      <section className="py-8 px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="max-w-6xl mx-auto flex flex-wrap gap-2 justify-center">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="capitalize"
            >
              {category === "all" ? "All Categories" : category}
            </Button>
          ))}
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {isLoadingProjects ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">Loading projects...</span>
            </div>
          ) : filteredProjects.length === 0 ? (
            <Card className="border-border">
              <CardContent className="py-16 text-center">
                <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No crowdfunding projects yet</h3>
                <p className="text-muted-foreground">
                  Launch one from the `My Patents` page after minting a patent NFT.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <Card key={project.id.toString()} className="border-border hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge variant="outline">{project.category}</Badge>
                      {getStatusBadge(project)}
                    </div>
                    <CardTitle className="text-lg leading-tight">{project.title}</CardTitle>
                    <CardDescription className="text-sm line-clamp-3">{project.description}</CardDescription>
                    <p className="text-sm text-muted-foreground">by {project.creator.slice(0, 6)}...{project.creator.slice(-4)}</p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-foreground">{formatEth(project.amountRaised)} raised</span>
                        <span className="text-muted-foreground">of {formatEth(project.fundingGoal)}</span>
                      </div>
                      <Progress value={getProgressPercentage(project.amountRaised, project.fundingGoal)} />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{Math.round(getProgressPercentage(project.amountRaised, project.fundingGoal))}%</span>
                        <span>{getDaysLeft(project.deadline)} days left</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {project.backers} backers
                      </div>
                      <div className="flex items-center gap-1">
                        <Coins className="h-4 w-4" />
                        {formatEth(project.userContribution)}
                      </div>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs font-mono text-muted-foreground break-all">
                      {project.patentHash}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button variant="ghost" size="sm" onClick={() => copyPatentHash(project.patentHash)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Patent Hash
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!getPatentFileUrl(project)}
                        onClick={() => {
                          const url = getPatentFileUrl(project)
                          if (url) {
                            window.open(url, "_blank", "noopener,noreferrer")
                          }
                        }}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Patent File
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!project.tokenURI}
                        onClick={() => {
                          const url = normalizeIpfsUrl(project.tokenURI)
                          if (url) {
                            window.open(url, "_blank", "noopener,noreferrer")
                          }
                        }}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View NFT Metadata
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open("/my-patents", "_blank", "noopener,noreferrer")}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open Patent Manager
                      </Button>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                        <p className="font-medium text-foreground mb-1">Why fund this?</p>
                        <p className="text-muted-foreground break-all">
                          {project.proofSummary || "Patent-linked campaign with on-chain patent hash and creator wallet proof."}
                        </p>
                      </div>

                      {project.revenueSharePromise && (
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                          <p className="font-medium text-foreground mb-1">Revenue-Share Promise</p>
                          <p className="text-muted-foreground">{project.revenueSharePromise}</p>
                          <p className="text-[11px] text-muted-foreground mt-2">
                            Creator promise only. This is not enforced by the smart contract yet.
                          </p>
                        </div>
                      )}
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="w-full" onClick={() => {
                          setActiveProjectId(project.id.toString())
                          setContributionAmount("")
                        }}>
                          <Target className="mr-2 h-4 w-4" />
                          Contribute
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Contribute to {project.title}</DialogTitle>
                          <DialogDescription>
                            Support this patent campaign with a real on-chain ETH contribution.
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-5">
                          {/* Funding Progress */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">{formatEth(project.amountRaised)} raised</span>
                              <span className="font-medium">{Math.round(getProgressPercentage(project.amountRaised, project.fundingGoal))}% of {formatEth(project.fundingGoal)}</span>
                            </div>
                            <Progress value={getProgressPercentage(project.amountRaised, project.fundingGoal)} className="h-2" />
                          </div>

                          <hr className="border-border" />

                          {/* Quick links */}
                          <div className="flex flex-wrap gap-2">
                            <Button variant="ghost" size="sm" onClick={() => copyPatentHash(project.patentHash)}>
                              <Copy className="mr-2 h-3.5 w-3.5" />
                              Copy Hash
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!getPatentFileUrl(project)}
                              onClick={() => {
                                const url = getPatentFileUrl(project)
                                if (url) window.open(url, "_blank", "noopener,noreferrer")
                              }}
                            >
                              <ExternalLink className="mr-2 h-3.5 w-3.5" />
                              Patent File
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!project.tokenURI}
                              onClick={() => {
                                const url = normalizeIpfsUrl(project.tokenURI)
                                if (url) window.open(url, "_blank", "noopener,noreferrer")
                              }}
                            >
                              <ExternalLink className="mr-2 h-3.5 w-3.5" />
                              NFT Metadata
                            </Button>
                          </div>

                          <hr className="border-border" />

                          {/* Contribution input */}
                          <div className="space-y-3">
                            <Label htmlFor={`contribution-${project.id.toString()}`} className="text-sm font-medium">Amount (ETH)</Label>
                            <Input
                              id={`contribution-${project.id.toString()}`}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="0.00"
                              value={activeProjectId === project.id.toString() ? contributionAmount : ""}
                              onChange={(e) => {
                                setActiveProjectId(project.id.toString())
                                setContributionAmount(e.target.value)
                              }}
                            />
                            <div className="flex gap-2">
                              {["0.001", "0.005", "0.01", "0.02"].map((amount) => (
                                <Button
                                  key={amount}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setActiveProjectId(project.id.toString())
                                    setContributionAmount(amount)
                                  }}
                                  className="flex-1 text-xs"
                                >
                                  {amount}
                                </Button>
                              ))}
                            </div>
                          </div>

                          <Button
                            onClick={() => handleContribute(project.id)}
                            disabled={!walletConnected || isContributing || project.status !== "Active"}
                            className="w-full"
                          >
                            {isContributing && activeProjectId === project.id.toString() ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                              </>
                            ) : !walletConnected ? (
                              <>
                                <Wallet className="mr-2 h-4 w-4" />
                                Connect Wallet First
                              </>
                            ) : project.status !== "Active" ? (
                              "Campaign Closed"
                            ) : (
                              <>
                                <Target className="mr-2 h-4 w-4" />
                                Contribute {contributionAmount ? `${contributionAmount} ETH` : ""}
                              </>
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-card">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-serif font-bold text-2xl text-foreground text-center mb-8">Platform Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">{formatEth(totalRaised)}</p>
              <p className="text-sm text-muted-foreground">Total Raised</p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">{totalBackers}</p>
              <p className="text-sm text-muted-foreground">Total Backers</p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">{projects.length}</p>
              <p className="text-sm text-muted-foreground">Projects Live</p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">{fundedCount}</p>
              <p className="text-sm text-muted-foreground">Successfully Funded</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
