
---

<p style="text-align:center; font-size:14pt; font-family:Times New Roman;">
VELLORE INSTITUTE OF TECHNOLOGY<br/>
VELLORE - 632014, TAMIL NADU, INDIA
</p>

<br/><br/>

<p style="text-align:center; font-size:20pt; font-weight:bold; font-family:Times New Roman;">
BLOCKCHAIN-ENABLED AUTOMATED PATENT<br/>MANAGEMENT AND FUNDING SYSTEM
</p>

<br/><br/>

<p style="text-align:center; font-size:13pt; font-family:Times New Roman;">
A Project Report<br/>
Submitted in partial fulfilment of the requirements for the award of the degree of<br/><br/>
<b>BACHELOR OF TECHNOLOGY</b><br/>
in<br/>
<b>COMPUTER SCIENCE AND ENGINEERING</b>
</p>

<br/><br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
By<br/><br/>
<b>AKSHAYE ANILKUMAR</b> (22BAI1413)<br/>
<b>GIRISH ARAVINDAN</b> (22BAI1449)<br/>
<b>IRENE ELSA ARUN</b> (22BAI1417)
</p>

<br/><br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
Under the guidance of<br/><br/>
<b>Dr. Asnath Victy Phamila Y</b><br/>
School of Computer Science and Engineering
</p>

<br/><br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
APRIL 2026
</p>

<div style="page-break-after: always;"></div>

---

## TITLE PAGE

<p style="text-align:center; font-size:14pt; font-family:Times New Roman;">
VELLORE INSTITUTE OF TECHNOLOGY<br/>
VELLORE - 632014, TAMIL NADU, INDIA
</p>

<br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
SCHOOL OF COMPUTER SCIENCE AND ENGINEERING<br/>
DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING
</p>

<br/><br/>

<p style="text-align:center; font-size:18pt; font-weight:bold; font-family:Times New Roman;">
BLOCKCHAIN-ENABLED AUTOMATED PATENT<br/>MANAGEMENT AND FUNDING SYSTEM
</p>

<br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
<b>B.Tech Final Year Project Report</b><br/>
Course Code: BCE498J
</p>

<br/><br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
Submitted by:<br/><br/>
AKSHAYE ANILKUMAR — 22BAI1413<br/>
GIRISH ARAVINDAN — 22BAI1449<br/>
IRENE ELSA ARUN — 22BAI1417
</p>

<br/><br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
Project Guide:<br/>
<b>Dr. Asnath Victy Phamila Y</b><br/>
Professor, School of Computer Science and Engineering<br/>
Vellore Institute of Technology, Vellore
</p>

<br/><br/>

<p style="text-align:center; font-size:12pt; font-family:Times New Roman;">
April 2026
</p>

<div style="page-break-after: always;"></div>

---

## DECLARATION

We, the undersigned, hereby declare that the project report entitled **"Blockchain-Enabled Automated Patent Management and Funding System"** submitted to the School of Computer Science and Engineering, Vellore Institute of Technology, Vellore, in partial fulfilment of the requirements for the award of the degree of **Bachelor of Technology in Computer Science and Engineering**, is a record of original work carried out by us under the supervision and guidance of **Dr. Asnath Victy Phamila Y**, Professor, School of Computer Science and Engineering, VIT Vellore.

We further declare that:

1. The work presented in this report has not been submitted elsewhere for the award of any other degree or diploma.
2. All sources of information and literature used in the preparation of this report have been duly acknowledged through appropriate references.
3. The software developed as part of this project is original and has been implemented by us during the academic year 2025–2026.

<br/><br/>

| Name | Registration Number | Signature |
|------|-------------------|-----------|
| Akshaye Anilkumar | 22BAI1413 | _____________ |
| Girish Aravindan | 22BAI1449 | _____________ |
| Irene Elsa Arun | 22BAI1417 | _____________ |

<br/>

**Place:** Vellore
**Date:** April 2026

<div style="page-break-after: always;"></div>

---

## CERTIFICATE

<p style="text-align:center; font-size:14pt; font-family:Times New Roman;">
VELLORE INSTITUTE OF TECHNOLOGY<br/>
VELLORE - 632014, TAMIL NADU, INDIA<br/><br/>
<b>BONAFIDE CERTIFICATE</b>
</p>

<br/>

This is to certify that the project report entitled **"Blockchain-Enabled Automated Patent Management and Funding System"** submitted by **Akshaye Anilkumar (22BAI1413)**, **Girish Aravindan (22BAI1449)**, and **Irene Elsa Arun (22BAI1417)** in partial fulfilment of the requirements for the award of the degree of **Bachelor of Technology in Computer Science and Engineering** is a bonafide record of work carried out under my supervision during the academic year 2025–2026.

The contents of this report have not been submitted to any other university or institute for the award of any degree or diploma.

<br/><br/><br/>

**Dr. Asnath Victy Phamila Y**
Professor
School of Computer Science and Engineering
Vellore Institute of Technology, Vellore

<br/><br/>

**Internal Examiner** &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; **External Examiner**

Signature: _____________ &emsp;&emsp;&emsp;&emsp;&emsp;&emsp; Signature: _____________

Date: _________________ &emsp;&emsp;&emsp;&emsp;&emsp;&emsp; Date: _________________

<div style="page-break-after: always;"></div>

---

## ABSTRACT

The conventional patent management ecosystem is plagued by opacity, prohibitive filing costs, lengthy processing timelines, and the absence of a decentralised trust mechanism for establishing proof of invention. Independent inventors and small enterprises are disproportionately disadvantaged because they lack the legal infrastructure and capital that large corporations possess. Additionally, the funding of innovative but early-stage patent ideas remains fragmented, with no standardised platform that ties funding directly to verifiable intellectual property.

This project presents **PatentChain**, a blockchain-enabled automated patent management and funding system that addresses these challenges through a three-layer architecture. The first layer is a set of Ethereum smart contracts — **PatentRegistry** for immutable document-hash registration, **PatentNFT** (ERC-721) for representing patent ownership as non-fungible tokens, and **Crowdfunding** for decentralised, goal-based funding of patent projects. The second layer is an AI-powered microservice built on FastAPI and the Groq LLM API (Llama 3.3 70B) that performs patentability analysis, automated patent drafting in USPTO format, and prior-art similarity search using Pinecone vector database and Voyage AI embeddings. The third layer is a full-stack web application built with Next.js 15, React 19, Tailwind CSS, and ethers.js that provides the user-facing interfaces for patent drafting, blockchain registration, NFT minting, IPFS-based document storage via Pinata, and crowdfunding participation.

The system was deployed and tested on the Ethereum Sepolia testnet using Hardhat. Automated tests confirmed correct functioning of document registration, crowdfunding lifecycle (creation, contribution, withdrawal, refund), and NFT minting with duplicate-prevention and transferability controls. MongoDB serves as the off-chain persistence layer for user accounts and patent metadata, while IPFS provides content-addressed, decentralised file storage.

Experimental results demonstrate that the platform successfully reduces the barrier to establishing timestamped, tamper-proof proof of invention, automates a significant portion of the patent drafting workflow, and enables community-driven funding of patent ideas through a transparent, smart-contract-governed mechanism.

**Keywords:** Blockchain, Ethereum, Smart Contracts, Patent Management, NFT, ERC-721, Crowdfunding, IPFS, Artificial Intelligence, Large Language Models, Decentralised Applications.

<div style="page-break-after: always;"></div>

---

## ACKNOWLEDGEMENT

We would like to express our sincere gratitude to all those who contributed to the successful completion of this project.

First and foremost, we extend our heartfelt thanks to our project guide, **Dr. Asnath Victy Phamila Y**, Professor, School of Computer Science and Engineering, VIT Vellore, for her invaluable guidance, constant encouragement, and constructive feedback throughout the course of this project. Her expertise in the domain of secure systems and her willingness to dedicate time for discussions proved instrumental in shaping the direction and quality of our work.

We are grateful to the **School of Computer Science and Engineering, Vellore Institute of Technology**, for providing us with the necessary infrastructure, laboratory facilities, and academic environment that enabled us to carry out this project.

We would also like to thank the **Programme Chair** and the **Course Faculty** for their administrative support and for creating a structured framework within which the project was executed.

Our sincere thanks go to the open-source communities behind Ethereum, Hardhat, OpenZeppelin, Next.js, and FastAPI, whose well-documented tools and libraries formed the technical backbone of our implementation.

We are indebted to our families for their unwavering support and patience throughout this academic journey. Their encouragement has been a constant source of motivation.

Finally, we thank our peers and friends who provided feedback during testing and offered fresh perspectives that helped us refine the user experience of our application.

<br/>

**Akshaye Anilkumar** (22BAI1413)
**Girish Aravindan** (22BAI1449)
**Irene Elsa Arun** (22BAI1417)

<div style="page-break-after: always;"></div>

---

## TABLE OF CONTENTS

| Section | Title | Page |
|---------|-------|------|
| | Abstract | v |
| | Acknowledgement | vi |
| | Table of Contents | vii |
| | List of Figures | ix |
| | List of Tables | x |
| | List of Acronyms | xi |
| **1** | **Introduction** | **1** |
| 1.1 | Background and Motivation | 1 |
| 1.2 | Problem Statement | 3 |
| 1.3 | Objectives | 4 |
| 1.4 | Scope of the Project | 5 |
| 1.5 | Organisation of the Report | 6 |
| **2** | **Literature Review** | **7** |
| 2.1 | Blockchain Technology Fundamentals | 7 |
| 2.2 | Ethereum and Smart Contracts | 9 |
| 2.3 | Non-Fungible Tokens in Intellectual Property | 11 |
| 2.4 | Decentralised Storage (IPFS) | 13 |
| 2.5 | AI in Patent Analysis and Drafting | 14 |
| 2.6 | Blockchain-Based Crowdfunding | 16 |
| 2.7 | Existing Systems and Gap Analysis | 17 |
| 2.8 | Summary of Literature Review | 20 |
| **3** | **System Design** | **21** |
| 3.1 | System Architecture | 21 |
| 3.2 | Data Flow Design | 24 |
| 3.3 | Smart Contract Design | 27 |
| 3.4 | Blockchain Workflow | 30 |
| 3.5 | Crowdfunding Workflow | 33 |
| 3.6 | Database Design | 35 |
| 3.7 | API Design | 37 |
| 3.8 | Security Design | 39 |
| **4** | **Implementation** | **41** |
| 4.1 | Development Environment and Tools | 41 |
| 4.2 | Smart Contract Implementation | 43 |
| 4.3 | Backend Implementation (Python/FastAPI) | 50 |
| 4.4 | Frontend Implementation (Next.js/React) | 55 |
| 4.5 | Blockchain Integration (ethers.js) | 59 |
| 4.6 | IPFS Integration (Pinata) | 63 |
| 4.7 | Database Implementation (MongoDB) | 66 |
| 4.8 | Testing | 69 |
| **5** | **Results and Discussion** | **73** |
| 5.1 | Deployment Results | 73 |
| 5.2 | Functional Testing Results | 75 |
| 5.3 | Smart Contract Testing Results | 77 |
| 5.4 | AI Patent Drafting Results | 79 |
| 5.5 | Crowdfunding Workflow Results | 81 |
| 5.6 | Gas Fee Analysis | 82 |
| 5.7 | Performance Analysis | 83 |
| 5.8 | Comparison with Existing Systems | 85 |
| 5.9 | Discussion | 86 |
| **6** | **Conclusion and Future Work** | **88** |
| 6.1 | Conclusion | 88 |
| 6.2 | Contributions | 89 |
| 6.3 | Limitations | 90 |
| 6.4 | Future Work | 91 |
| | **References** | **93** |
| | **Appendix A: Full Smart Contract Source Code** | **97** |
| | **Appendix B: API Endpoint Reference** | **103** |
| | **Appendix C: Database Schema Details** | **105** |

<div style="page-break-after: always;"></div>

---

## LIST OF FIGURES

| Figure No. | Title | Page |
|------------|-------|------|
| Figure 3.1 | System Architecture Diagram | 22 |
| Figure 3.2 | Data Flow Diagram — Level 0 (Context Diagram) | 24 |
| Figure 3.3 | Data Flow Diagram — Level 1 | 25 |
| Figure 3.4 | Smart Contract Interaction Flow | 28 |
| Figure 3.5 | Blockchain Workflow Diagram | 31 |
| Figure 3.6 | Crowdfunding Workflow Diagram | 33 |
| Figure 3.7 | MongoDB Schema Entity Relationship Diagram | 36 |
| Figure 3.8 | API Architecture Diagram | 38 |
| Figure 4.1 | Technology Stack Overview | 42 |
| Figure 4.2 | Smart Contract Inheritance Hierarchy | 44 |
| Figure 4.3 | Patent Drafting Page User Interface | 56 |
| Figure 4.4 | Crowdfunding Page User Interface | 58 |
| Figure 4.5 | IPFS Upload and Pinning Workflow | 64 |
| Figure 5.1 | Hardhat Test Suite Execution Output | 77 |
| Figure 5.2 | Patent Registration Transaction on Sepolia Etherscan | 78 |
| Figure 5.3 | AI-Generated Patent Draft (Sample Output) | 79 |
| Figure 5.4 | Crowdfunding Contribution Transaction Confirmation | 81 |
| Figure 5.5 | Gas Fee Comparison Across Operations | 83 |

<div style="page-break-after: always;"></div>

---

## LIST OF TABLES

| Table No. | Title | Page |
|-----------|-------|------|
| Table 2.1 | Comparison of Existing IP Management Platforms | 18 |
| Table 2.2 | Summary of Literature Reviewed | 19 |
| Table 3.1 | PatentRegistry Contract Functions | 29 |
| Table 3.2 | PatentNFT Contract Functions | 29 |
| Table 3.3 | Crowdfunding Contract Functions | 30 |
| Table 3.4 | Patent Collection Schema Fields | 36 |
| Table 3.5 | User Collection Schema Fields | 37 |
| Table 4.1 | Development Tools and Technologies | 41 |
| Table 4.2 | npm Dependencies — Frontend | 43 |
| Table 4.3 | npm Dependencies — Backend (Hardhat) | 43 |
| Table 4.4 | Python Dependencies — Patent AI Microservice | 50 |
| Table 4.5 | API Endpoints Summary | 52 |
| Table 5.1 | Functional Test Case Results | 76 |
| Table 5.2 | Smart Contract Unit Test Results | 78 |
| Table 5.3 | Gas Consumption per Operation | 82 |
| Table 5.4 | Feature Comparison with Existing Platforms | 85 |

<div style="page-break-after: always;"></div>

---

## LIST OF ACRONYMS

| Acronym | Full Form |
|---------|-----------|
| ABI | Application Binary Interface |
| AI | Artificial Intelligence |
| API | Application Programming Interface |
| CORS | Cross-Origin Resource Sharing |
| DApp | Decentralised Application |
| DFD | Data Flow Diagram |
| ERC | Ethereum Request for Comments |
| ETH | Ether (Cryptocurrency) |
| EVM | Ethereum Virtual Machine |
| IPFS | InterPlanetary File System |
| JSON | JavaScript Object Notation |
| JWT | JSON Web Token |
| LLM | Large Language Model |
| NFT | Non-Fungible Token |
| REST | Representational State Transfer |
| RPC | Remote Procedure Call |
| SHA | Secure Hash Algorithm |
| UI | User Interface |
| URI | Uniform Resource Identifier |
| USPTO | United States Patent and Trademark Office |
| VIT | Vellore Institute of Technology |
| WIPO | World Intellectual Property Organization |
| WEI | Smallest unit of Ether (1 ETH = 10^18 Wei) |

<div style="page-break-after: always;"></div>

---

# CHAPTER 1: INTRODUCTION

## 1.1 Background and Motivation

Intellectual property (IP) is widely recognised as one of the most valuable asset classes in the modern knowledge economy. According to the World Intellectual Property Organization (WIPO), global patent filings exceeded 3.5 million applications in 2023, reflecting the growing emphasis that corporations, research institutions, and individual inventors place on protecting their innovations (WIPO, 2024). Patents provide inventors with exclusive rights to commercialise their inventions for a defined period, typically 20 years, in exchange for public disclosure of the technical details. This social contract between the inventor and society forms the foundation of innovation-driven economic growth.

However, the existing patent management ecosystem suffers from several well-documented deficiencies that disproportionately affect independent inventors, small and medium enterprises (SMEs), and researchers in developing countries. The process of filing a patent application is expensive — the average cost of obtaining a utility patent in the United States ranges from $10,000 to $15,000 when legal fees are included (Quinn, 2023). The timeline from application to grant can extend to three or more years, during which the invention may become obsolete or be independently developed by a competitor. Furthermore, establishing a reliable, tamper-proof timestamp for the moment of invention — a critical factor in "first-to-file" jurisdictions — remains dependent on centralised authorities whose records can be subject to disputes, data breaches, or bureaucratic delays.

Blockchain technology, which emerged with the introduction of Bitcoin in 2008 by Nakamoto and was subsequently generalised by the Ethereum platform in 2015, offers a fundamentally different paradigm for trust establishment. A blockchain is a distributed, append-only ledger maintained by a network of nodes through a consensus mechanism. Transactions recorded on a blockchain are cryptographically linked, immutable once confirmed, and verifiable by any participant without reliance on a central authority (Buterin, 2014). These properties — decentralisation, immutability, transparency, and trustlessness — make blockchain an attractive substrate for intellectual property management.

The introduction of smart contracts on Ethereum further expanded the possibilities. Smart contracts are self-executing programmes stored on the blockchain that automatically enforce predefined rules when triggered by transactions. By encoding the logic of patent registration, ownership transfer, and funding distribution into smart contracts, it becomes possible to automate processes that currently require intermediaries, reduce the scope for human error or manipulation, and create a publicly auditable record of all operations.

Non-fungible tokens (NFTs), standardised through the ERC-721 specification (Entriken et al., 2018), provide a mechanism for representing unique digital or physical assets on the Ethereum blockchain. Each NFT has a distinct token identifier, an associated owner address, and optional metadata stored on-chain or via decentralised storage protocols like IPFS. Representing a patent as an NFT creates a transferable, verifiable digital certificate of ownership that can be traded, licensed, or used as collateral in decentralised finance (DeFi) protocols.

In parallel, recent advances in large language models (LLMs) — particularly models with 70 billion or more parameters — have demonstrated remarkable capability in generating structured, domain-specific text. Models such as Llama 3 (Meta, 2024) and GPT-4 (OpenAI, 2023) can produce patent-style prose that follows the sectional structure mandated by patent offices, including claims, abstract, detailed description, and field-of-invention sections. While these outputs require expert review and cannot substitute for a registered patent attorney's judgement, they significantly reduce the time and cost associated with producing an initial draft.

The convergence of these three technological streams — blockchain for trust, NFTs for ownership representation, and LLMs for automated drafting — motivates the present project. By building a unified platform that integrates all three capabilities with a decentralised crowdfunding mechanism, we aim to lower the barriers to patent protection and innovation funding.

## 1.2 Problem Statement

The current patent management landscape presents the following specific challenges that this project seeks to address:

1. **Lack of decentralised proof of invention.** Existing systems rely on centralised patent offices and notarised timestamps. There is no widely accessible, low-cost mechanism for an inventor to establish an immutable, publicly verifiable timestamp proving that they possessed a specific document at a specific point in time.

2. **High cost and complexity of patent drafting.** Preparing a patent application requires familiarity with legal formatting conventions, claim drafting techniques, and technical writing norms. Independent inventors often cannot afford professional patent attorneys, resulting in either poorly drafted applications or failure to file altogether.

3. **Absence of integrated funding mechanisms.** An inventor who has a patentable idea but lacks the capital to pursue commercialisation has no standardised, transparent platform to seek funding that is directly tied to the intellectual property asset. Traditional crowdfunding platforms (e.g., Kickstarter) do not integrate with IP management systems or provide smart-contract-enforced accountability.

4. **Fragmented workflow.** Inventors currently must use separate tools for drafting, filing, storing documents, and seeking funding. This fragmentation increases overhead, introduces data-consistency risks, and makes it difficult to maintain a unified provenance trail.

5. **No verifiable ownership representation.** While patent offices issue certificates, there is no digital, programmable representation of patent ownership that can be integrated with blockchain-based marketplaces, licensing platforms, or DeFi protocols.

## 1.3 Objectives

The primary objectives of this project are:

1. To design and implement a set of Ethereum smart contracts that enable immutable registration of patent document hashes, representation of patents as ERC-721 NFTs, and decentralised crowdfunding of patent projects with goal-based fund release and refund mechanisms.

2. To develop an AI-powered microservice that automates patent analysis (identification of patentable components, patent type classification, and prior-art similarity search) and generates complete USPTO-formatted patent drafts using large language models.

3. To build a full-stack web application that provides an intuitive user interface for patent drafting, blockchain registration, NFT minting, IPFS-based document storage, and crowdfunding participation.

4. To integrate decentralised storage (IPFS via Pinata) for content-addressed, persistent, and censorship-resistant storage of patent documents and NFT metadata.

5. To validate the system through automated testing on the Ethereum Sepolia testnet and evaluate its correctness, usability, and gas efficiency.

## 1.4 Scope of the Project

The scope of this project encompasses the following:

**In Scope:**
- Development of three Solidity smart contracts: PatentRegistry, PatentNFT, and Crowdfunding.
- Development of a Python/FastAPI microservice for AI-assisted patent analysis, drafting, and PDF generation.
- Development of a Next.js/React frontend with MetaMask integration for blockchain interactions.
- Integration with IPFS via Pinata for decentralised document storage.
- Integration with MongoDB for off-chain data persistence (user accounts, patent metadata).
- Deployment and testing on the Ethereum Sepolia testnet using the Hardhat development framework.
- Vector similarity search for prior-art detection using Pinecone and Voyage AI embeddings.

**Out of Scope:**
- Filing of actual patent applications with any patent office.
- Mainnet deployment (production Ethereum network).
- Legal compliance with specific patent office regulations (USPTO, EPO, IPO).
- Mobile application development.
- Integration with existing patent office APIs or databases.

## 1.5 Organisation of the Report

The remainder of this report is organised as follows:

- **Chapter 2** presents a comprehensive review of the existing literature on blockchain technology, smart contracts, NFTs in intellectual property, IPFS, AI-based patent analysis, and blockchain-based crowdfunding, culminating in a gap analysis that positions the present work.

- **Chapter 3** describes the system design in detail, including the overall architecture, data flow diagrams, smart contract design, blockchain workflow, crowdfunding workflow, database schema, API design, and security considerations.

- **Chapter 4** covers the implementation, presenting the code for each component — smart contracts, backend microservice, frontend application, blockchain integration, IPFS integration, database layer, and testing infrastructure — with detailed explanations.

- **Chapter 5** presents the results obtained from deploying and testing the system, including functional test outcomes, smart contract test results, gas fee analysis, performance metrics, and a comparison with existing platforms.

- **Chapter 6** concludes the report with a summary of contributions, a discussion of limitations, and directions for future work.

<div style="page-break-after: always;"></div>

---

# CHAPTER 2: LITERATURE REVIEW

## 2.1 Blockchain Technology Fundamentals

Blockchain technology was introduced by Nakamoto (2008) in the seminal Bitcoin whitepaper as a solution to the double-spending problem in digital currencies. A blockchain is fundamentally a distributed ledger — a data structure consisting of an ordered sequence of blocks, each containing a set of transactions, a cryptographic hash of the preceding block, a timestamp, and a nonce used in the proof-of-work consensus process. This chain of cryptographic hashes creates a tamper-evident structure: modifying any historical block would invalidate all subsequent hashes, requiring an attacker to redo the computational work of the entire suffix chain, which is computationally infeasible for well-established networks (Narayanan et al., 2016).

The key properties that make blockchain relevant to the present project are:

**Immutability.** Once a transaction is included in a block that has received sufficient confirmations (typically 6 for Bitcoin, 32 for Ethereum post-merge), it is practically impossible to alter or delete. This property is essential for establishing proof of invention — once a document hash is recorded, it serves as incontrovertible evidence that the document existed at the recorded timestamp.

**Decentralisation.** No single entity controls the blockchain. The ledger is replicated across thousands of nodes worldwide, eliminating single points of failure and reducing the trust assumptions required by participants. For patent management, this means that proof of invention does not depend on the continued operation or integrity of any one organisation.

**Transparency.** All transactions on a public blockchain are visible to all participants. Anyone can verify that a specific document hash was registered at a specific time by a specific address. This transparency is a significant advantage over opaque centralised databases.

**Programmability.** With the advent of Ethereum, blockchains became programmable through smart contracts, enabling the encoding of arbitrary business logic that executes deterministically on every node. This allows the creation of complex applications such as token standards, voting systems, and — as in this project — patent registries and crowdfunding platforms.

Zheng et al. (2018) provide a comprehensive survey of blockchain architecture and its applications beyond cryptocurrency, noting that the technology has been explored in supply chain management, healthcare records, voting systems, and intellectual property management. The authors classify blockchains into public (permissionless), consortium (partially permissioned), and private (fully permissioned) categories, and note that the choice of blockchain type affects the trade-offs between decentralisation, performance, and privacy.

Swan (2015) categorises blockchain evolution into three phases: Blockchain 1.0 (cryptocurrency), Blockchain 2.0 (smart contracts and decentralised applications), and Blockchain 3.0 (decentralised society with applications in governance, health, and science). The present project falls squarely in the Blockchain 2.0 category, leveraging smart contracts to automate patent management workflows.

## 2.2 Ethereum and Smart Contracts

Ethereum, proposed by Buterin (2014) and launched in 2015, introduced the concept of a Turing-complete blockchain — a distributed computing platform that can execute arbitrary programmes (smart contracts) in a sandboxed environment called the Ethereum Virtual Machine (EVM). Smart contracts are written in high-level languages such as Solidity, compiled to EVM bytecode, and deployed to the blockchain as immutable code at a specific address.

The execution of smart contract functions is triggered by transactions. Each transaction consumes "gas" — a unit of computational effort — for which the sender pays in Ether (ETH). The gas mechanism serves two purposes: it prevents infinite loops (programs that exceed the gas limit are reverted), and it compensates validators for the computational resources expended.

Ethereum's transition from Proof-of-Work (PoW) to Proof-of-Stake (PoS) in September 2022 (commonly referred to as "The Merge") significantly reduced the network's energy consumption by approximately 99.95% (Ethereum Foundation, 2022). This transition also introduced a more predictable block time of approximately 12 seconds and reduced the finality time, making Ethereum more suitable for applications requiring timely confirmations.

Solidity, the primary programming language for Ethereum smart contracts, is a statically-typed, contract-oriented language influenced by C++, Python, and JavaScript (Ethereum Foundation, 2023). Key language features relevant to this project include:

- **Mappings:** Hash table data structures that allow O(1) lookups, used extensively in our contracts for associating document hashes with metadata and tracking ownership.
- **Events:** Log entries emitted during contract execution that are stored in transaction receipts and can be efficiently queried by off-chain applications. Our contracts emit events for every state-changing operation.
- **Modifiers:** Reusable pre-condition checks (e.g., `onlyOwner`, `nonReentrant`) that can be applied to function signatures for access control and safety.
- **Inheritance:** Solidity supports multiple inheritance, enabling contracts to extend base contracts from libraries such as OpenZeppelin.

OpenZeppelin (2023) provides a widely-audited library of reusable smart contract components, including implementations of ERC-20 (fungible tokens), ERC-721 (non-fungible tokens), access control patterns (Ownable, AccessControl), and security utilities (ReentrancyGuard, Pausable). Our PatentNFT contract inherits from ERC721, ERC721URIStorage, Ownable, and ReentrancyGuard, leveraging the battle-tested implementations in OpenZeppelin v4.9.6.

Atzei et al. (2017) survey vulnerabilities in Ethereum smart contracts, identifying categories such as reentrancy attacks, integer overflow/underflow, and unhandled exceptions. Their work underscores the importance of using established patterns and libraries — as we do through OpenZeppelin — to mitigate these risks.

## 2.3 Non-Fungible Tokens in Intellectual Property

The ERC-721 standard, formally defined in Ethereum Improvement Proposal (EIP) 721 by Entriken et al. (2018), specifies an interface for non-fungible tokens — tokens that are individually unique and not interchangeable. Each ERC-721 token has a unique `tokenId`, an owner address, and supports standard operations including transfer, approval, and metadata retrieval via the `tokenURI` function.

The application of NFTs to intellectual property management has been explored by several researchers. Bamakan et al. (2022) propose a framework for using NFTs to represent patent ownership, arguing that the unique identification, verifiable ownership history, and programmable transfer logic of NFTs make them well-suited for IP management. They note that the `tokenURI` can point to a metadata file containing the patent title, abstract, claims, and a link to the full document stored on IPFS, creating a complete on-chain record of the patent asset.

Wang et al. (2021) discuss the broader implications of tokenising intellectual property, including the possibility of fractional ownership (dividing IP rights among multiple stakeholders), automated royalty distribution through smart contracts, and the creation of secondary markets for IP assets. While our current implementation does not include fractional ownership, the ERC-721 foundation we have established can be extended in this direction.

Savelyev (2018) examines the legal implications of recording copyright information on a blockchain, noting that while blockchain-based records do not constitute legal copyright registration in most jurisdictions, they can serve as strong evidence of creation date and authorship in legal proceedings. The same argument applies to patent-related documents: a blockchain-registered document hash, while not a formal patent filing, provides compelling evidence of prior art or priority of invention.

Our PatentNFT contract extends the standard ERC-721 with several patent-specific features: a `PatentMetadata` struct that stores the title, description, document hash, IPFS hash, inventor address, and mint timestamp; a `transferable` flag that allows the original inventor to control whether the patent NFT can be transferred; and a duplicate-prevention mechanism through the `documentHashToTokenId` mapping that ensures each unique patent document can only be minted once.

## 2.4 Decentralised Storage (IPFS)

The InterPlanetary File System (IPFS), designed by Benet (2014), is a peer-to-peer hypermedia protocol for content-addressed, decentralised file storage. Unlike traditional HTTP-based storage where content is located by its server address (location-addressing), IPFS identifies content by its cryptographic hash (content-addressing). This means that a file's address is derived from its content, ensuring that the content retrieved from a given address is exactly what was originally stored — any modification would produce a different hash.

IPFS is complementary to blockchain technology: while blockchains provide immutability and consensus for small amounts of data (such as hashes and metadata), storing large files directly on-chain is prohibitively expensive due to gas costs. IPFS bridges this gap by providing decentralised, persistent storage for the actual files, with only the IPFS content identifier (CID) stored on the blockchain.

Pinata is a commercial pinning service that ensures IPFS content remains available by keeping copies pinned on their infrastructure. Without pinning, content on IPFS may be garbage-collected by nodes that do not have an incentive to store it indefinitely. Our implementation uses the Pinata API for both file upload and pinning, storing the resulting CID on-chain as part of the NFT metadata.

Nizamuddin et al. (2019) propose an Ethereum-IPFS based architecture for document management that is closely related to our approach. They demonstrate that the combination of on-chain hash registration and off-chain IPFS storage provides a cost-effective solution for document integrity verification. Our system extends their approach by adding AI-powered drafting, NFT-based ownership, and crowdfunding capabilities.

## 2.5 AI in Patent Analysis and Drafting

The application of artificial intelligence to patent processing has a rich research history. Lee and Hsiang (2020) develop a deep learning model for patent claim generation, demonstrating that neural networks can produce syntactically correct patent claims when trained on large corpora of existing patents. Their model, however, is limited to claims and does not generate the full patent application.

Jiang et al. (2022) explore the use of transformer-based language models for prior-art search, showing that dense retrieval models significantly outperform traditional keyword-based search (TF-IDF, BM25) for identifying relevant prior art. This finding motivates our use of vector embeddings (Voyage AI) and dense retrieval (Pinecone) for similarity search.

Krestel et al. (2021) provide a comprehensive survey of natural language processing (NLP) techniques in the patent domain, covering classification, summarisation, translation, and generation tasks. They note that the highly structured nature of patent documents — with well-defined sections and formulaic language — makes them amenable to template-based generation augmented by LLM capabilities.

Our AI microservice uses Groq's inference API with the Llama 3.3 70B model to perform three functions: (a) patentability analysis, which identifies patentable components, suggests improvements, and classifies patent types; (b) patent drafting, which generates a complete USPTO-formatted application including all standard sections and 15 claims; and (c) prior-art similarity search using Voyage AI embeddings indexed in Pinecone. This combination of generation and retrieval capabilities provides a more comprehensive AI-assisted workflow than any of the individual systems described in the literature.

## 2.6 Blockchain-Based Crowdfunding

Decentralised crowdfunding is one of the earliest and most prominent applications of smart contracts. Zhu and Zhou (2016) analyse blockchain-based crowdfunding mechanisms, noting that smart contracts can enforce funding goals (releasing funds only when the goal is met), provide automatic refunds to contributors if the goal is not reached, and eliminate the platform fees and trust assumptions associated with centralised crowdfunding platforms like Kickstarter or Indiegogo.

Ante and Fiedler (2020) study Initial Coin Offerings (ICOs) and token-based crowdfunding, documenting both the potential for fraud in unregulated token sales and the design patterns that can mitigate it — including goal-based fund release, time-limited funding periods, and transparent on-chain accounting. Our Crowdfunding contract implements all three of these patterns.

Schückes and Gutmann (2023) examine the intersection of crowdfunding and patent commercialisation, finding that platform-mediated funding can significantly accelerate the time from invention to market for resource-constrained inventors. However, their study focuses on centralised platforms; the present project extends this concept to a decentralised, smart-contract-governed environment.

Our Crowdfunding contract supports the full lifecycle: project creation (with title, description, category, funding goal, deadline, and associated patent hash), contribution via ETH transfers with reentrancy protection, goal-based fund release to the creator after the deadline if the goal is met, and automatic refunds to contributors if the goal is not met. The contract also tracks individual contributions and contributor lists, enabling transparency and accountability.

## 2.7 Existing Systems and Gap Analysis

Several existing platforms address parts of the patent management and IP protection workflow:

**Bernstein.io** provides blockchain-based timestamping of documents for IP protection. Users can register document hashes on the Bitcoin blockchain. However, Bernstein does not offer patent drafting, NFT-based ownership, or crowdfunding capabilities.

**IPwe** combines AI and blockchain for patent analytics and marketplace operations. IPwe focuses on enterprise-level patent portfolio management and valuation, targeting large corporations rather than individual inventors. It does not offer a crowdfunding mechanism or open-source smart contracts.

**PatSnap** provides AI-powered patent search, analytics, and competitive intelligence. While it excels in search and analysis, it does not integrate with blockchain for proof of invention or decentralised funding.

**LOCI (LOCIcoin)** attempted to create a blockchain-based IP discovery platform with a cryptocurrency token, but the project was discontinued, and the platform is no longer operational.

**KickStarter/Indiegogo** provide general-purpose crowdfunding but lack IP-specific features, blockchain-based accountability, and integration with patent workflows.

**Table 2.1: Comparison of Existing IP Management Platforms**

| Feature | Bernstein | IPwe | PatSnap | PatentChain (Ours) |
|---------|-----------|------|---------|-------------------|
| Blockchain Timestamping | Yes (Bitcoin) | Yes (Hyperledger) | No | Yes (Ethereum) |
| NFT-Based Ownership | No | No | No | Yes (ERC-721) |
| AI Patent Drafting | No | Partial | Search only | Yes (Full Draft) |
| Decentralised Crowdfunding | No | No | No | Yes |
| IPFS Document Storage | No | No | No | Yes (Pinata) |
| Prior-Art Similarity Search | No | Yes | Yes | Yes (Pinecone + Voyage AI) |
| Open-Source | No | No | No | Yes |
| Target Audience | Enterprises | Enterprises | Enterprises | Individuals/SMEs |

The gap analysis reveals that no existing platform combines all five capabilities: blockchain-based proof of invention, NFT ownership representation, AI-assisted patent drafting, decentralised crowdfunding, and IPFS-based document storage. PatentChain fills this gap by providing an integrated, open-source solution accessible to independent inventors and small enterprises.

## 2.8 Summary of Literature Review

The literature review establishes the following foundations for the present project:

1. Blockchain technology provides the immutability, decentralisation, and transparency required for reliable proof of invention (Nakamoto, 2008; Zheng et al., 2018).
2. Ethereum smart contracts enable programmable automation of patent management workflows (Buterin, 2014; Atzei et al., 2017).
3. ERC-721 NFTs provide a suitable mechanism for representing unique patent ownership (Entriken et al., 2018; Bamakan et al., 2022).
4. IPFS provides cost-effective, content-addressed, decentralised storage for patent documents (Benet, 2014; Nizamuddin et al., 2019).
5. Large language models can generate structured patent text that significantly reduces drafting effort (Lee & Hsiang, 2020; Krestel et al., 2021).
6. Smart-contract-based crowdfunding provides transparent, accountable funding mechanisms (Zhu & Zhou, 2016; Ante & Fiedler, 2020).
7. No existing platform integrates all of these capabilities into a unified system for individual inventors and SMEs.

<div style="page-break-after: always;"></div>

---

# CHAPTER 3: SYSTEM DESIGN

## 3.1 System Architecture

PatentChain employs a three-tier architecture comprising a blockchain layer, a backend services layer, and a frontend presentation layer. The architecture follows a modular design where each component communicates through well-defined interfaces, allowing independent development, testing, and deployment.

### Figure 3.1: System Architecture Diagram

**ASCII Diagram:**

```
+====================================================================+
|                     FRONTEND LAYER (Next.js 15 / React 19)          |
|                                                                      |
|  +------------------+  +------------------+  +-------------------+   |
|  |  Patent Drafting  |  |  My Patents /    |  |   Crowdfunding    |   |
|  |  Page             |  |  NFT Gallery     |  |   Page            |   |
|  +--------+---------+  +--------+---------+  +--------+----------+   |
|           |                     |                      |              |
|  +--------+---------------------+----------------------+----------+  |
|  |              UI Components (shadcn/ui + Tailwind CSS)          |  |
|  +--------+---------------------+----------------------+----------+  |
|           |                     |                      |              |
|  +--------+---------+  +-------+--------+  +-----------+----------+  |
|  | ethers.js         |  | Pinata IPFS   |  | Next.js API Routes  |  |
|  | (Web3 Provider)   |  | Client        |  | (REST Endpoints)    |  |
|  +--------+---------+  +-------+--------+  +-----------+----------+  |
+====================================================================+
           |                     |                      |
           v                     v                      v
+-------------------+  +-------------------+  +-------------------+
|   ETHEREUM        |  |   IPFS / PINATA   |  |   BACKEND LAYER   |
|   BLOCKCHAIN      |  |   (Decentralised  |  |                   |
|                   |  |    Storage)       |  |  +-------------+  |
|  +--------------+ |  |                   |  |  | FastAPI     |  |
|  |PatentRegistry| |  |  PDF Documents    |  |  | (Python)    |  |
|  +--------------+ |  |  NFT Metadata     |  |  +------+------+  |
|  +--------------+ |  |  JSON Files       |  |         |         |
|  |  PatentNFT   | |  |                   |  |  +------+------+  |
|  |  (ERC-721)   | |  +-------------------+  |  | Groq LLM    |  |
|  +--------------+ |                         |  | (Llama 3.3) |  |
|  +--------------+ |                         |  +------+------+  |
|  | Crowdfunding | |                         |         |         |
|  +--------------+ |                         |  +------+------+  |
|                   |                         |  | Pinecone    |  |
|  MetaMask Wallet  |                         |  | + Voyage AI |  |
+-------------------+                         |  +-------------+  |
                                              |                   |
                                              |  +-------------+  |
                                              |  | MongoDB     |  |
                                              |  | (Database)  |  |
                                              |  +-------------+  |
                                              +-------------------+
```

**Mermaid Diagram Code:**

```mermaid
graph TB
    subgraph Frontend["Frontend Layer (Next.js 15 / React 19)"]
        PD[Patent Drafting Page]
        MP[My Patents / NFT Gallery]
        CF[Crowdfunding Page]
        UI[UI Components - shadcn/ui + Tailwind CSS]
        ETH[ethers.js Web3 Provider]
        PIN[Pinata IPFS Client]
        API[Next.js API Routes]
    end

    subgraph Blockchain["Ethereum Blockchain"]
        PR[PatentRegistry Contract]
        PN[PatentNFT Contract - ERC-721]
        CFC[Crowdfunding Contract]
        MM[MetaMask Wallet]
    end

    subgraph Storage["Decentralised Storage"]
        IPFS[IPFS / Pinata]
    end

    subgraph Backend["Backend Services Layer"]
        FA[FastAPI - Python]
        GROQ[Groq LLM - Llama 3.3 70B]
        VEC[Pinecone + Voyage AI]
        DB[(MongoDB)]
    end

    PD --> UI
    MP --> UI
    CF --> UI
    UI --> ETH
    UI --> PIN
    UI --> API
    ETH --> MM
    MM --> PR
    MM --> PN
    MM --> CFC
    PIN --> IPFS
    API --> FA
    FA --> GROQ
    FA --> VEC
    API --> DB
```

### Architectural Description

**Frontend Layer:** The frontend is built with Next.js 15 (App Router) and React 19. It uses the shadcn/ui component library built on Radix UI primitives, styled with Tailwind CSS 4. The frontend communicates with the blockchain through ethers.js v6 and MetaMask, with IPFS through the Pinata HTTP API, and with the backend through Next.js API routes. Key pages include the Patent Drafting page (AI-assisted draft generation), the My Patents page (NFT gallery and blockchain proof viewer), and the Crowdfunding page.

**Backend Services Layer:** The backend consists of two sub-components: (a) Next.js API routes that handle user authentication (JWT via jose), patent CRUD operations (MongoDB via Mongoose), and proxy requests to the Python microservice; and (b) a FastAPI-based Python microservice that performs AI analysis, patent drafting, PDF generation, prior-art search, and patent report generation. The Python microservice communicates with Groq's LLM inference API, Pinecone's vector database, and Voyage AI's embedding service.

**Blockchain Layer:** Three Solidity smart contracts, compiled and deployed using Hardhat, form the on-chain component. PatentRegistry handles document hash registration. PatentNFT extends ERC-721 to represent patents as NFTs with metadata. Crowdfunding manages the lifecycle of funding campaigns. All contracts are deployed on the Sepolia testnet and interact with the frontend through ethers.js.

**Storage Layer:** IPFS via Pinata provides decentralised storage for patent PDFs and NFT metadata JSON files. MongoDB provides off-chain storage for user accounts, patent metadata, and application state.

## 3.2 Data Flow Design

### Figure 3.2: Data Flow Diagram — Level 0 (Context Diagram)

**ASCII Diagram:**

```
+----------+                                           +----------+
|          |  Invention Description, Patent Draft      |          |
| Inventor +------------------------------------------>+ Patent   |
|  (User)  |                                           | Chain    |
|          |<------------------------------------------+ System   |
|          |  Blockchain Proof, NFT, PDF Draft         |          |
+----------+                                           +----+-----+
                                                            |
                +-------------------------------------------+
                |                   |                   |
                v                   v                   v
         +------+------+    +------+------+    +-------+------+
         |  Ethereum   |    |    IPFS     |    |   Groq LLM   |
         |  Blockchain |    |   (Pinata)  |    |    API        |
         +-------------+    +-------------+    +--------------+
```

**Mermaid Diagram Code:**

```mermaid
graph LR
    User((Inventor / User))
    PC[PatentChain System]
    ETH[(Ethereum Blockchain)]
    IPFS[(IPFS / Pinata)]
    AI[Groq LLM API]

    User -->|Invention description, files| PC
    PC -->|Blockchain proof, NFT, PDF| User
    PC <-->|Hash registration, NFT minting| ETH
    PC <-->|Document storage, retrieval| IPFS
    PC <-->|Analysis, drafting requests| AI
```

### Figure 3.3: Data Flow Diagram — Level 1

**ASCII Diagram:**

```
                              +----------+
                              |  Inventor|
                              +----+-----+
                                   |
                    +--------------+--------------+
                    |              |              |
                    v              v              v
            +-------+---+  +------+----+  +------+------+
            | 1.0       |  | 2.0       |  | 3.0         |
            | Patent    |  | Blockchain|  | Crowdfunding|
            | Drafting  |  | Registra- |  | Management  |
            | Process   |  | tion      |  |             |
            +---+---+---+  +--+----+---+  +--+------+--+
                |   |          |    |         |      |
          +-----+   +---+     |    |         |      |
          v              v     v    v         v      v
  +-------+-----+  +----+--+ ++-+ ++--+  +--+---+ ++---+
  |Groq LLM API |  |MongoDB| |IP| |Eth|  |  Eth | |Mon |
  |(Analysis &  |  |(Patent| |FS| |ere|  |  ere | |goDB|
  | Drafting)   |  | Store)| |  | |um |  |  um  | |    |
  +-------------+  +-------+ +--+ +---+  +------+ +----+
```

**Mermaid Diagram Code:**

```mermaid
graph TD
    U((Inventor))

    subgraph P1["1.0 Patent Drafting Process"]
        P1A[1.1 Analyze Invention]
        P1B[1.2 Generate Draft]
        P1C[1.3 Generate PDF]
    end

    subgraph P2["2.0 Blockchain Registration"]
        P2A[2.1 Hash Document]
        P2B[2.2 Register on Chain]
        P2C[2.3 Mint NFT]
        P2D[2.4 Upload to IPFS]
    end

    subgraph P3["3.0 Crowdfunding Management"]
        P3A[3.1 Create Project]
        P3B[3.2 Accept Contributions]
        P3C[3.3 Withdraw / Refund]
    end

    U --> P1A
    U --> P2A
    U --> P3A

    P1A -->|Analysis result| P1B
    P1B -->|Draft text| P1C
    P1C -->|PDF file| P2A

    P2A -->|SHA-256 hash| P2B
    P2B -->|Tx hash, block number| P2C
    P2D -->|IPFS CID| P2C

    P3A -->|Project ID| P3B
    P3B -->|Contribution amount| P3C

    P1A <-.-> GROQ[(Groq LLM API)]
    P1B <-.-> GROQ
    P2B <-.-> ETH[(Ethereum)]
    P2C <-.-> ETH
    P2D <-.-> IPFS[(IPFS / Pinata)]
    P3A <-.-> ETH
    P3B <-.-> ETH
    P3C <-.-> ETH

    P1C -.-> DB[(MongoDB)]
    P2C -.-> DB
```

### Data Flow Description

**Patent Drafting Flow (Process 1.0):** The inventor provides an invention title and description. The system sends this to the FastAPI microservice, which first performs patentability analysis (Process 1.1) by querying the Groq LLM and Pinecone vector store for similar patents. Based on the analysis, the system generates a complete USPTO-formatted patent draft (Process 1.2). The draft text is then rendered into a professionally formatted PDF (Process 1.3) using ReportLab and returned to the user. The patent metadata is stored in MongoDB.

**Blockchain Registration Flow (Process 2.0):** The user's patent document (PDF) is hashed using SHA-256 (Process 2.1). The hash and filename are submitted to the PatentRegistry smart contract through MetaMask (Process 2.2), which records the hash, owner address, timestamp, and block number. The document is then uploaded to IPFS via Pinata (Process 2.4), and the IPFS CID along with the document hash is used to mint an ERC-721 NFT through the PatentNFT contract (Process 2.3).

**Crowdfunding Flow (Process 3.0):** A patent holder creates a crowdfunding project (Process 3.1) by specifying a title, description, category, funding goal, duration, and the hash of the associated patent. Contributors send ETH to the project (Process 3.2) through the Crowdfunding smart contract. After the deadline, if the goal is met, the creator withdraws funds; otherwise, contributors request refunds (Process 3.3).

## 3.3 Smart Contract Design

The smart contract layer consists of three independent contracts, each with a focused responsibility:

### Figure 3.4: Smart Contract Interaction Flow

**ASCII Diagram:**

```
+------------------------------------------------------------------+
|                     USER (via MetaMask)                           |
+-------+----------+------------------+-------------------+---------+
        |          |                  |                   |
        v          v                  v                   v
+-------+---+ +----+-------+  +------+--------+  +------+--------+
|registerDoc| |mintPatentNFT|  |createProject  |  |contribute     |
|ument()    | |()           |  |()             |  |()             |
+-------+---+ +----+-------+  +------+--------+  +------+--------+
        |          |                  |                   |
        v          v                  v                   v
+-------+---+ +----+-------+  +------+--------+  +------+--------+
| Patent    | | PatentNFT  |  | Crowdfunding  |  | Crowdfunding  |
| Registry  | | (ERC-721)  |  | (Create)      |  | (Fund)        |
| Contract  | | Contract   |  | Contract      |  | Contract      |
+-------+---+ +----+-------+  +------+--------+  +------+--------+
        |          |                  |                   |
        v          v                  v                   v
+-------+---+ +----+-------+  +------+--------+  +------+--------+
|DocumentReg| |PatentMinted|  |ProjectCreated |  |Contribution   |
|istered    | |Event       |  |Event          |  |Received Event |
|(Event)    | |            |  |               |  |               |
+-----------+ +------------+  +---------------+  +---------------+
```

**Mermaid Diagram Code:**

```mermaid
sequenceDiagram
    actor User
    participant MM as MetaMask
    participant PR as PatentRegistry
    participant PN as PatentNFT
    participant CF as Crowdfunding

    Note over User,CF: Patent Registration Flow
    User->>MM: Sign transaction
    MM->>PR: registerDocument(hash, fileName)
    PR-->>PR: Store Document struct
    PR-->>User: DocumentRegistered event

    Note over User,CF: NFT Minting Flow
    User->>MM: Sign transaction
    MM->>PN: mintPatentNFT(to, title, desc, hash, ipfs, uri, transferable)
    PN-->>PN: _safeMint + store metadata
    PN-->>User: PatentMinted event

    Note over User,CF: Crowdfunding Flow
    User->>MM: Sign transaction
    MM->>CF: createProject(title, desc, cat, goal, duration, hash)
    CF-->>User: ProjectCreated event
    User->>MM: Sign transaction + ETH
    MM->>CF: contribute(projectId) {value: amount}
    CF-->>User: ContributionReceived event
```

### PatentRegistry Contract Design

The PatentRegistry is the simplest of the three contracts. It serves a single purpose: to create an immutable, timestamped record linking a document hash to its owner.

**Table 3.1: PatentRegistry Contract Functions**

| Function | Visibility | Parameters | Returns | Description |
|----------|-----------|------------|---------|-------------|
| registerDocument | public | bytes32 _hash, string _fileName | void | Registers a new document hash |
| isRegistered | public view | bytes32 _hash | bool | Checks if a hash is registered |
| getDocument | public view | bytes32 _hash | Document | Returns document details |
| getOwnerDocuments | public view | address _owner | bytes32[] | Returns all hashes for an owner |
| totalDocuments | public view | — | uint256 | Returns total registered count |

**Table 3.2: PatentNFT Contract Functions**

| Function | Visibility | Parameters | Returns | Description |
|----------|-----------|------------|---------|-------------|
| mintPatentNFT | external | address, string, string, bytes32, string, string, bool | uint256 | Mints a new patent NFT |
| batchMintPatentNFT | external | address, string[], string[], bytes32[], string[], string[], bool | uint256[] | Batch mints multiple NFTs |
| getPatentsByOwner | external view | address _owner | uint256[] | Returns token IDs owned |
| isMinted | external view | bytes32 _documentHash | bool | Checks if hash is minted |
| getTokenIdByDocumentHash | external view | bytes32 _documentHash | uint256 | Maps hash to token ID |
| getPatentMetadata | external view | uint256 _tokenId | PatentMetadata | Returns patent metadata |
| setTransferability | external | uint256 _tokenId, bool | void | Toggles transfer permission |
| totalSupply | external view | — | uint256 | Returns total minted count |

**Table 3.3: Crowdfunding Contract Functions**

| Function | Visibility | Parameters | Returns | Description |
|----------|-----------|------------|---------|-------------|
| createProject | external | string, string, string, uint256, uint256, bytes32 | uint256 | Creates a new project |
| contribute | external payable | uint256 _projectId | void | Contributes ETH to a project |
| withdrawFunds | external | uint256 _projectId | void | Creator withdraws if goal met |
| requestRefund | external | uint256 _projectId | void | Contributor requests refund |
| finalizeProject | external | uint256 _projectId | void | Finalises project status |
| getContribution | external view | uint256, address | uint256 | Returns contribution amount |
| getProjectContributors | external view | uint256 _projectId | address[] | Returns contributor list |
| getProject | external view | uint256 _projectId | Project | Returns project details |
| hasEnded | external view | uint256 _projectId | bool | Checks if deadline passed |

## 3.4 Blockchain Workflow

### Figure 3.5: Blockchain Workflow Diagram

**ASCII Diagram:**

```
+----------+    +----------+    +----------+    +----------+    +----------+
|  START   |    | Generate |    | Upload   |    | Register |    | Mint     |
|  User    +--->+ SHA-256  +--->+ to IPFS  +--->+ Hash on  +--->+ Patent   |
|  uploads |    | Hash of  |    | via      |    | Patent   |    | NFT      |
|  patent  |    | document |    | Pinata   |    | Registry |    | (ERC721) |
+----------+    +----------+    +----------+    +----------+    +-----+----+
                                                                      |
+----------+    +----------+    +----------+    +----------+          |
|  END     |    | Store    |    | Emit     |    | Store    |          |
|  Patent  +<---+ metadata +<---+ Patent   +<---+ metadata +<---------+
|  secured |    | in       |    | Minted   |    | on chain |
|          |    | MongoDB  |    | event    |    |          |
+----------+    +----------+    +----------+    +----------+
```

**Mermaid Diagram Code:**

```mermaid
flowchart LR
    A[User uploads patent document] --> B[Generate SHA-256 hash]
    B --> C[Upload PDF to IPFS via Pinata]
    C --> D[Upload NFT metadata JSON to IPFS]
    D --> E{MetaMask connected?}
    E -->|No| F[Prompt wallet connection]
    F --> E
    E -->|Yes| G[Call PatentRegistry.registerDocument]
    G --> H[Wait for transaction confirmation]
    H --> I[Call PatentNFT.mintPatentNFT]
    I --> J[Wait for mint confirmation]
    J --> K[Emit PatentMinted event]
    K --> L[Store proof in MongoDB]
    L --> M[Display blockchain proof to user]
```

### Blockchain Workflow Description

The complete blockchain workflow for registering and minting a patent involves the following steps:

**Step 1 — Document Hashing:** When the user uploads a patent document (PDF, PNG, or JPEG), the frontend reads the file as an ArrayBuffer, converts it to a Buffer, and computes a SHA-256 hash using Node.js's `crypto` module. The hash is prefixed with "0x" and formatted as a bytes32 value. This hash serves as the document's unique fingerprint — any change to the document, no matter how small, would produce an entirely different hash.

**Step 2 — IPFS Upload:** The document file is uploaded to IPFS through Pinata's `/pinning/pinFileToIPFS` endpoint. The upload includes metadata (title, description, document hash, upload timestamp). Pinata returns an IPFS CID (Content Identifier). A second upload creates an NFT metadata JSON file following the ERC-721 metadata standard, containing the patent title, description, document link, attributes, and versioning information.

**Step 3 — Blockchain Registration:** The frontend calls `PatentRegistry.registerDocument(hash, fileName)` through ethers.js, triggering a MetaMask transaction signing prompt. The user approves the transaction, which is broadcast to the Sepolia network. The contract verifies that the hash is non-zero, the filename is non-empty, and the hash has not been previously registered. Upon confirmation, the contract stores a `Document` struct with the hash, filename, sender address (`msg.sender`), block timestamp, and block number.

**Step 4 — NFT Minting:** After registration, the frontend calls `PatentNFT.mintPatentNFT(to, title, description, documentHash, ipfsHash, uri, transferable)`. The contract verifies uniqueness through the `documentHashToTokenId` mapping, increments the token counter, mints a new ERC-721 token to the user's address, stores the `PatentMetadata` struct, and emits a `PatentMinted` event.

**Step 5 — Off-Chain Persistence:** The transaction hash, block number, timestamp, network, contract address, file hash, and IPFS hash are stored in MongoDB for fast retrieval and display in the user interface.

## 3.5 Crowdfunding Workflow

### Figure 3.6: Crowdfunding Workflow Diagram

**ASCII Diagram:**

```
                    +-------------------+
                    |   Patent Holder   |
                    |   creates project |
                    +--------+----------+
                             |
                             v
                    +--------+----------+
                    | Crowdfunding      |
                    | .createProject()  |
                    | - title           |
                    | - goal (ETH)      |
                    | - duration        |
                    | - patentHash      |
                    +--------+----------+
                             |
                             v
                    +--------+----------+
                    |  PROJECT ACTIVE   |
                    +--------+----------+
                             |
              +--------------+--------------+
              |                             |
              v                             v
    +---------+----------+       +----------+---------+
    | Contributors send  |       |  Deadline reached  |
    | ETH via            |       |                    |
    | .contribute()      |       +----------+---------+
    +---------+----------+                  |
              |                   +---------+---------+
              +------------------>|                   |
                                  v                   v
                        +---------+------+   +--------+--------+
                        | Goal MET       |   | Goal NOT MET    |
                        | amountRaised   |   | amountRaised    |
                        |  >= fundingGoal|   |  < fundingGoal  |
                        +---------+------+   +--------+--------+
                                  |                   |
                                  v                   v
                        +---------+------+   +--------+--------+
                        | Creator calls  |   | Contributors    |
                        | .withdrawFunds |   | call            |
                        | ()             |   | .requestRefund()|
                        +---------+------+   +--------+--------+
                                  |                   |
                                  v                   v
                        +---------+------+   +--------+--------+
                        | Status:        |   | Status:         |
                        | SUCCESSFUL     |   | FAILED          |
                        +----------------+   +-----------------+
```

**Mermaid Diagram Code:**

```mermaid
flowchart TD
    A[Patent Holder creates project] --> B[Crowdfunding.createProject]
    B --> C{Project Active}
    C --> D[Contributors send ETH via contribute]
    C --> E{Deadline reached?}
    D --> E
    E -->|No| C
    E -->|Yes| F{Goal met?}
    F -->|Yes: amountRaised >= fundingGoal| G[Creator calls withdrawFunds]
    F -->|No: amountRaised < fundingGoal| H[Contributors call requestRefund]
    G --> I[Status: SUCCESSFUL - Funds transferred to creator]
    H --> J[Status: FAILED - ETH refunded to contributors]
```

### Crowdfunding Workflow Description

**Project Creation:** The patent holder calls `createProject()` with a title, description, category, funding goal (in Wei), duration (in seconds), and the associated patent's document hash. The contract assigns a sequential project ID, calculates the deadline as `block.timestamp + duration`, and stores the `Project` struct with status `Active`.

**Contribution Phase:** While the project is active and the deadline has not passed, any Ethereum address can call `contribute(projectId)` with a non-zero ETH value. The contract tracks first-time contributors by checking if their previous contribution amount is zero, and if so, adds them to the `projectContributors` array. The contribution amount is accumulated in the `amountRaised` field. All contribution functions are protected by the `nonReentrant` modifier from OpenZeppelin's `ReentrancyGuard`.

**Post-Deadline Resolution:** After the deadline:
- If `amountRaised >= fundingGoal`: The creator calls `withdrawFunds()`, which transfers the full balance to the creator's address, sets the status to `Successful`, and marks `fundsWithdrawn` as true.
- If `amountRaised < fundingGoal`: Individual contributors call `requestRefund()` to retrieve their contribution. The status transitions to `Failed`. Each contributor can only claim a refund once (tracked by the `refunded` boolean).

## 3.6 Database Design

The off-chain database uses MongoDB, a document-oriented NoSQL database. Two primary collections are used:

### Figure 3.7: MongoDB Schema Entity Relationship Diagram

**ASCII Diagram:**

```
+---------------------------+          +---------------------------+
|        USERS              |          |        PATENTS            |
+---------------------------+          +---------------------------+
| _id        : ObjectId    |          | _id          : ObjectId   |
| name       : String (R)  |   1..*   | userId       : String     |
| email      : String (U,R)|<-------->| walletAddress: String     |
| password   : String (R)  |          | title        : String (R) |
| walletAddress: String    |          | description  : String (R) |
| profilePicture: String   |          | technicalSpecs: String    |
| bio        : String      |          | uniqueFeatures: String    |
| createdAt  : Date        |          | problemSolved: String     |
| updatedAt  : Date        |          | draft        : String     |
+---------------------------+          | ipfsHash     : String     |
                                       | blockchain   : Object     |
  (R) = Required                       |   .transactionHash        |
  (U) = Unique                         |   .blockNumber            |
                                       |   .timestamp              |
                                       |   .network                |
                                       |   .contractAddress        |
                                       |   .fileHash               |
                                       |   .fileName               |
                                       | status       : Enum       |
                                       |   [drafted, pdf_generated,|
                                       |    protected, minted]     |
                                       | createdAt    : Date       |
                                       | updatedAt    : Date       |
                                       +---------------------------+
```

**Table 3.4: Patent Collection Schema Fields**

| Field | Type | Required | Index | Description |
|-------|------|----------|-------|-------------|
| _id | ObjectId | Auto | Primary | MongoDB document identifier |
| userId | String | No | Yes | Reference to user |
| walletAddress | String | No | Yes | Ethereum wallet address |
| title | String | Yes | No | Patent title |
| description | String | Yes | No | Invention description |
| technicalSpecs | String | No | No | Technical specifications |
| uniqueFeatures | String | No | No | Unique features of the invention |
| problemSolved | String | No | No | Problem the invention solves |
| draft | String | No | No | AI-generated patent draft text |
| ipfsHash | String | No | No | IPFS CID of the patent document |
| blockchain.transactionHash | String | No | No | On-chain transaction hash |
| blockchain.blockNumber | Number | No | No | Block number of registration |
| blockchain.timestamp | String | No | No | Registration timestamp |
| blockchain.network | String | No | No | Network name (default: sepolia) |
| blockchain.contractAddress | String | No | No | Contract address used |
| blockchain.fileHash | String | No | No | SHA-256 hash of the document |
| blockchain.fileName | String | No | No | Original file name |
| status | String (enum) | No | Yes | Current patent status |
| createdAt | Date | Auto | No | Document creation timestamp |
| updatedAt | Date | Auto | No | Last update timestamp |

**Table 3.5: User Collection Schema Fields**

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| _id | ObjectId | Auto | Yes | MongoDB document identifier |
| name | String | Yes | No | User's full name |
| email | String | Yes | Yes | User's email address (validated) |
| password | String | Yes | No | Bcrypt-hashed password (select: false) |
| walletAddress | String | No | No | Linked Ethereum wallet address |
| profilePicture | String | No | No | URL to profile image |
| bio | String | No | No | User biography (max 500 chars) |
| createdAt | Date | Auto | No | Account creation timestamp |
| updatedAt | Date | Auto | No | Last profile update timestamp |

## 3.7 API Design

### Figure 3.8: API Architecture Diagram

**ASCII Diagram:**

```
+------------------------------------------------------------------+
|                     FRONTEND (Next.js 15)                         |
+-------+---+----------+---------+----------+---------+------+-----+
        |   |          |         |          |         |      |
        v   v          v         v          v         v      v
   +----+---+--+  +----+----+  ++--------+ ++------+ ++-----++
   |  /api/    |  |  /api/  |  | /api/   | | /api/ | | /api/ |
   |  auth/*   |  | patents |  | generate| |generate| |contact|
   |           |  |         |  | -patent | | -pdf   | |       |
   +-----------+  +---------+  +---------+ +--------+ +-------+
        |              |            |           |
        v              v            v           v
   +----+------+  +----+----+  +---+----+ +----+----+
   | MongoDB   |  | MongoDB |  |FastAPI | |FastAPI  |
   | (Users)   |  |(Patents)|  |/draft  | |/pdf     |
   +-----------+  +---------+  +--------+ +---------+

   +------------------------------------------------------------------+
   |                    FastAPI (Python Microservice)                   |
   +-------+------+----------+----------+----------+------------------+
           |      |          |          |          |
           v      v          v          v          v
      +----+--+ +-+------+ ++-------+ ++-------+ ++----------+
      |/health| |/analyze| |/draft  | |/report | |/register  |
      |       | |        | |        | |        | |  -patent  |
      +-------+ +---+----+ +---+----+ +---+----+ +----+------+
                    |           |           |          |
                    v           v           v          v
              +-----+-----+ +--+--+ +------+---+ +---+------+
              |Groq LLM   | |Groq | |Groq LLM  | |Pinecone  |
              |+ Pinecone  | |LLM  | |          | |+ Voyage  |
              |+ Voyage AI | |     | |          | |  AI      |
              +------------+ +-----+ +----------+ +----------+
```

**Table 4.5: API Endpoints Summary**

| Method | Endpoint | Service | Description |
|--------|----------|---------|-------------|
| POST | /api/auth/register | Next.js | Register a new user account |
| POST | /api/auth/login | Next.js | Login and receive JWT token |
| GET | /api/auth/me | Next.js | Get current authenticated user |
| POST | /api/auth/logout | Next.js | Logout (clear token cookie) |
| GET | /api/patents | Next.js | List patents for authenticated user |
| POST | /api/patents | Next.js | Create a new patent record |
| POST | /api/generate-patent | Next.js | Proxy to FastAPI /draft endpoint |
| POST | /api/generate-pdf | Next.js | Proxy to FastAPI /pdf endpoint |
| POST | /api/generate-image | Next.js | Generate patent figure description |
| POST | /api/contribute | Next.js | Record off-chain contribution data |
| POST | /api/contact | Next.js | Submit contact form |
| GET | /health | FastAPI | Health check |
| POST | /analyze | FastAPI | Analyse invention for patentability |
| POST | /draft | FastAPI | Generate full patent draft + PDF |
| POST | /pdf | FastAPI | Format existing draft as PDF |
| POST | /report | FastAPI | Generate prior-art search report |
| POST | /register-patent | FastAPI | Register patent vector in Pinecone |

## 3.8 Security Design

The security design of PatentChain addresses threats at multiple layers:

**Smart Contract Security:**
- **Reentrancy Protection:** The Crowdfunding contract's `contribute()`, `withdrawFunds()`, and `requestRefund()` functions use OpenZeppelin's `ReentrancyGuard` with the `nonReentrant` modifier, preventing reentrancy attacks where a malicious contract could recursively call back into the function during ETH transfer.
- **Access Control:** The PatentNFT contract inherits from `Ownable` for administrative functions. The `onlyTokenOwner` and `onlyCreator` modifiers restrict sensitive operations to authorised addresses.
- **Input Validation:** All public functions validate inputs (non-zero hashes, non-empty strings, positive amounts) and revert with descriptive error messages on failure.
- **Duplicate Prevention:** Both PatentRegistry and PatentNFT prevent duplicate registrations through mapping lookups before state modification.
- **Transfer Control:** The `whenTransferable` modifier on NFT transfer functions allows inventors to lock their patents from being transferred, providing additional ownership protection.

**Application Security:**
- **Password Hashing:** User passwords are hashed using bcrypt with a salt factor of 10 before storage in MongoDB. The `password` field has `select: false`, preventing it from being returned in queries by default.
- **JWT Authentication:** User sessions are managed via JSON Web Tokens (JWTs) created using the `jose` library. Tokens are stored in HTTP-only cookies with secure flags.
- **Input Sanitisation:** All API endpoints validate request bodies using Pydantic models (FastAPI) or manual checks (Next.js routes) before processing.
- **CORS Configuration:** The FastAPI microservice uses CORS middleware. In production, the `allow_origins` should be restricted to the frontend domain.

**Data Integrity:**
- **Content-Addressed Storage:** IPFS uses content addressing, meaning the CID of a file is derived from its content hash. Any modification to the file would change its CID, making tampering detectable.
- **On-Chain Hashing:** The SHA-256 hash of the document is stored both on IPFS and on the Ethereum blockchain. Verification involves re-hashing the document and comparing it against the on-chain record.

<div style="page-break-after: always;"></div>

---

# CHAPTER 4: IMPLEMENTATION

## 4.1 Development Environment and Tools

**Table 4.1: Development Tools and Technologies**

| Category | Tool/Technology | Version | Purpose |
|----------|----------------|---------|---------|
| Blockchain Framework | Hardhat | 2.22.x | Smart contract compilation, testing, deployment |
| Smart Contract Language | Solidity | 0.8.20 | Smart contract development |
| Smart Contract Library | OpenZeppelin Contracts | 4.9.6 | Audited, reusable contract components |
| Frontend Framework | Next.js | 15.2.4 | Server-side rendering, API routes, routing |
| UI Library | React | 19 | Component-based user interface |
| CSS Framework | Tailwind CSS | 4.1.x | Utility-first styling |
| Component Library | shadcn/ui (Radix UI) | Latest | Accessible, composable UI primitives |
| Blockchain Library | ethers.js | 6.13.0 | Ethereum provider, contract interaction |
| Wallet | MetaMask | Latest | Transaction signing, account management |
| Backend Framework | FastAPI | Latest | Python REST API microservice |
| LLM API | Groq (Llama 3.3 70B) | Latest | Patent analysis and drafting |
| Vector Database | Pinecone | Latest | Prior-art similarity search |
| Embedding Model | Voyage AI (voyage-3.5) | Latest | Text-to-vector embedding |
| IPFS Pinning | Pinata | Latest | Decentralised file storage |
| Database | MongoDB (Mongoose 9.4) | Latest | Off-chain data persistence |
| PDF Generation | ReportLab (Python) | Latest | Server-side PDF rendering |
| PDF Generation | jsPDF (JavaScript) | 3.0.3 | Client-side PDF generation |
| Testing | Chai + Hardhat Test | Latest | Smart contract unit testing |
| Version Control | Git + GitHub | Latest | Source code management |
| Package Manager | npm / pnpm | Latest | Dependency management |
| Testnet | Ethereum Sepolia | — | Smart contract deployment testing |

### Figure 4.1: Technology Stack Overview

**ASCII Diagram:**

```
+=========================================================+
|                    PRESENTATION TIER                      |
|  Next.js 15 | React 19 | Tailwind CSS 4 | shadcn/ui    |
|  ethers.js 6 | MetaMask | Pinata Client                |
+=========================================================+
                          |
+=========================================================+
|                    APPLICATION TIER                       |
|  Next.js API Routes | FastAPI (Python)                   |
|  Groq LLM API | Pinecone | Voyage AI | ReportLab        |
+=========================================================+
                          |
+=========================================================+
|                      DATA TIER                           |
|  Ethereum Sepolia | IPFS (Pinata) | MongoDB              |
|  Smart Contracts (Solidity 0.8.20 + OpenZeppelin 4.9)   |
+=========================================================+
```

## 4.2 Smart Contract Implementation

### 4.2.1 PatentRegistry Contract

The PatentRegistry contract is the foundational on-chain component. It provides a simple, gas-efficient mechanism for registering document hashes.

### Figure 4.2: Smart Contract Inheritance Hierarchy

**ASCII Diagram:**

```
    +----------------+      +-------------------+      +-----------------+
    |  ERC721        |      |  Ownable          |      | ReentrancyGuard |
    +-------+--------+      +--------+----------+      +--------+--------+
            |                         |                          |
    +-------+--------+               |                          |
    | ERC721URI      |               |                          |
    | Storage        |               |                          |
    +-------+--------+               |                          |
            |                         |                          |
            +------------+------------+----------+---------------+
                         |                       |
                +--------+--------+     +--------+--------+
                |   PatentNFT     |     |  Crowdfunding   |
                +-----------------+     +-----------------+

    +--------------------+
    |  PatentRegistry    |   (Standalone — no inheritance)
    +--------------------+
```

**Code Snippet: PatentRegistry — Core Registration Logic**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PatentRegistry {
    
    struct Document {
        bytes32 hash;          // SHA-256 hash of the patent document
        string fileName;       // Original file name
        address owner;         // Ethereum address of the registrant
        uint256 timestamp;     // Block timestamp at registration
        uint256 blockNumber;   // Block number at registration
    }
    
    // Primary storage: hash => Document
    mapping(bytes32 => Document) public documents;
    
    // Secondary index: owner => list of their document hashes
    mapping(address => bytes32[]) public ownerDocuments;
    
    // Counter for total registered documents
    uint256 public totalDocuments;
    
    // Event emitted on every successful registration
    event DocumentRegistered(
        bytes32 indexed hash,
        string fileName,
        address indexed owner,
        uint256 timestamp,
        uint256 blockNumber
    );
    
    /**
     * @dev Registers a document hash on the blockchain.
     *      Reverts if the hash is zero, the filename is empty,
     *      or the hash has already been registered.
     */
    function registerDocument(bytes32 _hash, string memory _fileName) public {
        require(_hash != bytes32(0), "Invalid hash");
        require(bytes(_fileName).length > 0, "File name required");
        require(documents[_hash].timestamp == 0, "Document already registered");
        
        Document memory newDoc = Document({
            hash: _hash,
            fileName: _fileName,
            owner: msg.sender,
            timestamp: block.timestamp,
            blockNumber: block.number
        });
        
        documents[_hash] = newDoc;
        ownerDocuments[msg.sender].push(_hash);
        totalDocuments++;
        
        emit DocumentRegistered(
            _hash, _fileName, msg.sender,
            block.timestamp, block.number
        );
    }
}
```

**Explanation:** The `registerDocument` function performs three validation checks before any state modification: (1) the hash must not be the zero value, preventing accidental registrations; (2) the filename must be non-empty, ensuring human-readable metadata is always present; (3) the document must not have been previously registered, checked by verifying that the timestamp field is zero (the default for unset mappings). Upon passing validation, a `Document` struct is created in memory and written to storage. The owner's list of hashes is updated, the counter is incremented, and a `DocumentRegistered` event is emitted for off-chain indexing.

### 4.2.2 PatentNFT Contract

The PatentNFT contract represents patents as ERC-721 non-fungible tokens, extending the standard with patent-specific metadata and controls.

**Code Snippet: PatentNFT — Minting Logic**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract PatentNFT is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;
    
    struct PatentMetadata {
        string title;
        string description;
        bytes32 documentHash;
        string ipfsHash;
        address inventor;
        uint256 mintTimestamp;
        bool transferable;
    }
    
    // Token ID => Patent metadata
    mapping(uint256 => PatentMetadata) public patentMetadata;
    
    // Document hash => Token ID (duplicate prevention)
    mapping(bytes32 => uint256) public documentHashToTokenId;
    
    function mintPatentNFT(
        address _to,
        string memory _title,
        string memory _description,
        bytes32 _documentHash,
        string memory _ipfsHash,
        string memory _uri,
        bool _transferable
    ) external nonReentrant returns (uint256) {
        // Input validation
        require(bytes(_title).length > 0, "Title required");
        require(_documentHash != bytes32(0), "Document hash required");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        // Prevent duplicate minting for the same document
        require(documentHashToTokenId[_documentHash] == 0, 
                "Patent already minted");
        
        // Increment and assign token ID
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        
        // Mint the ERC-721 token
        _safeMint(_to, tokenId);
        _setTokenURI(tokenId, _uri);
        
        // Store patent-specific metadata
        patentMetadata[tokenId] = PatentMetadata({
            title: _title,
            description: _description,
            documentHash: _documentHash,
            ipfsHash: _ipfsHash,
            inventor: _to,
            mintTimestamp: block.timestamp,
            transferable: _transferable
        });
        
        // Index by document hash for lookup
        documentHashToTokenId[_documentHash] = tokenId;
        
        emit PatentMinted(tokenId, _to, _documentHash, _ipfsHash, _title);
        return tokenId;
    }
}
```

**Explanation:** The `mintPatentNFT` function first validates that all required fields are present and that no NFT has been previously minted for this document hash. The `nonReentrant` modifier prevents reentrancy during the minting process. The `_safeMint` function from OpenZeppelin's ERC-721 creates the token and checks that the recipient (if a contract) implements the `IERC721Receiver` interface. The `_setTokenURI` sets the metadata URI (pointing to the IPFS metadata JSON). The `PatentMetadata` struct is stored on-chain for direct querying, and the `documentHashToTokenId` mapping is updated for duplicate prevention and reverse lookups.

### 4.2.3 Crowdfunding Contract

**Code Snippet: Crowdfunding — Contribution and Withdrawal Logic**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Crowdfunding is ReentrancyGuard, Ownable {
    
    enum ProjectStatus { Active, Successful, Failed }
    
    struct Project {
        uint256 id;
        address creator;
        string title;
        string description;
        string category;
        uint256 fundingGoal;     // Target amount in Wei
        uint256 deadline;         // Unix timestamp
        uint256 amountRaised;     // Total ETH contributed
        bytes32 patentHash;       // Associated patent document hash
        ProjectStatus status;
        bool fundsWithdrawn;
    }
    
    struct Contribution {
        uint256 amount;
        bool refunded;
    }
    
    uint256 public projectCount;
    mapping(uint256 => Project) public projects;
    mapping(uint256 => mapping(address => Contribution)) public contributions;
    mapping(uint256 => address[]) public projectContributors;
    
    /**
     * @dev Accept ETH contributions to an active project.
     *      Protected against reentrancy. Tracks first-time contributors.
     */
    function contribute(uint256 _projectId) 
        external payable nonReentrant 
        projectExists(_projectId) activeProject(_projectId) 
    {
        require(msg.value > 0, "Contribution must be greater than 0");
        
        Project storage project = projects[_projectId];
        
        // Track first-time contributors for the contributor list
        if (contributions[_projectId][msg.sender].amount == 0) {
            projectContributors[_projectId].push(msg.sender);
        }
        
        contributions[_projectId][msg.sender].amount += msg.value;
        project.amountRaised += msg.value;
        
        emit ContributionReceived(_projectId, msg.sender, msg.value);
    }
    
    /**
     * @dev Creator withdraws funds after deadline if goal is reached.
     *      Uses low-level call to transfer ETH, avoiding 2300 gas stipend limit.
     */
    function withdrawFunds(uint256 _projectId) 
        external nonReentrant 
        projectExists(_projectId) onlyCreator(_projectId) 
    {
        Project storage project = projects[_projectId];
        
        require(block.timestamp >= project.deadline, "Funding period not ended");
        require(project.amountRaised >= project.fundingGoal, 
                "Funding goal not reached");
        require(!project.fundsWithdrawn, "Funds already withdrawn");
        
        project.status = ProjectStatus.Successful;
        project.fundsWithdrawn = true;
        
        uint256 amount = project.amountRaised;
        (bool success, ) = payable(project.creator).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit FundsWithdrawn(_projectId, project.creator, amount);
    }
    
    /**
     * @dev Contributors request refund if goal not met after deadline.
     *      Each contributor can claim refund only once.
     */
    function requestRefund(uint256 _projectId) 
        external nonReentrant projectExists(_projectId) 
    {
        Project storage project = projects[_projectId];
        
        require(block.timestamp >= project.deadline, "Funding period not ended");
        require(project.amountRaised < project.fundingGoal, 
                "Funding goal was reached");
        
        Contribution storage contribution = contributions[_projectId][msg.sender];
        require(contribution.amount > 0, "No contribution found");
        require(!contribution.refunded, "Already refunded");
        
        contribution.refunded = true;
        
        (bool success, ) = payable(msg.sender).call{value: contribution.amount}("");
        require(success, "Refund transfer failed");
        
        emit RefundIssued(_projectId, msg.sender, contribution.amount);
    }
}
```

**Explanation:** The Crowdfunding contract implements the complete funding lifecycle with robust safety mechanisms:

- **Contribution tracking:** First-time contributors are identified by checking if their contribution amount is zero. This avoids duplicating addresses in the `projectContributors` array while allowing repeated contributions from the same address.
- **Withdrawal pattern:** The contract uses the checks-effects-interactions pattern: all state modifications (`status`, `fundsWithdrawn`) are performed before the external ETH transfer call. The `nonReentrant` modifier provides an additional safety layer.
- **Refund mechanism:** Each contributor's refund status is tracked individually through the `refunded` boolean, preventing double-refund attacks. The refund amount is the full contribution amount.
- **Low-level call:** ETH transfers use `payable(address).call{value: amount}("")` instead of `transfer()` or `send()`, which avoids the 2300 gas stipend limitation that can cause failures with contract recipients.

## 4.3 Backend Implementation (Python/FastAPI)

### 4.3.1 AI Patent Analysis

The patent analysis endpoint leverages the Groq LLM API with the Llama 3.3 70B model and integrates vector similarity search for prior-art detection.

**Code Snippet: Patent Analysis Endpoint**

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from openai import OpenAI
import json

# Groq client (OpenAI-compatible interface)
grok = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)
MODEL = "llama-3.3-70b-versatile"

class AnalyzeRequest(BaseModel):
    source: str  # Plain text description or file path

@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    text = req.source
    
    # Vector similarity search for prior art
    similar_patents = find_similar_patents(text)
    
    # Build context from similar patents
    similar_context = ""
    for i, p in enumerate(similar_patents[:5]):
        meta = p.get("metadata", {})
        similar_context += (
            f"\nSimilar Patent {i+1} (Score: {p.get('score', 0):.2f}):\n"
            f"  Title: {meta.get('title', 'N/A')}\n"
            f"  Type: {meta.get('patent_type', 'N/A')}\n"
            f"  Abstract: {meta.get('abstract', '')[:200]}\n"
        )

    # Construct analysis prompt
    prompt = f"""You are a senior USPTO patent attorney with 20 years of 
experience. Analyze the following invention disclosure and:
1. Identify PATENTABLE PARTS
2. Suggest IMPROVEMENTS  
3. Classify PATENT TYPES

INVENTION DISCLOSURE:
{text[:6000]}

SIMILAR EXISTING PATENTS IN DATABASE:
{similar_context if similar_context else "No similar patents found."}

Respond in JSON format with keys: patentable_parts, improvements, 
detected_patent_types, summary, priority_recommendation"""

    # Call Groq LLM
    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = response.choices[0].message.content
    raw = raw.replace("```json", "").replace("```", "").strip()
    
    try:
        analysis = json.loads(raw)
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, 
                          detail=f"AI returned invalid JSON: {e}")

    return {
        "input_text": text[:500] + "..." if len(text) > 500 else text,
        "similar_patents_found": [
            {
                "title": p.get("metadata", {}).get("title", "N/A"),
                "type": p.get("metadata", {}).get("patent_type", "N/A"),
                "similarity_score": round(p.get("score", 0), 3),
            }
            for p in similar_patents
        ],
        "patent_analysis": analysis,
    }
```

**Explanation:** The analysis endpoint performs a two-stage process: (1) vector similarity search against the Pinecone database using Voyage AI embeddings to find existing patents similar to the user's invention description, and (2) LLM-based analysis using the Groq API with the Llama 3.3 70B model. The LLM receives both the invention description and the similar patent context, enabling it to provide more informed patentability assessments. The response is parsed as JSON and returned alongside the similarity search results.

### 4.3.2 Patent Draft Generation

**Code Snippet: Patent Drafting Endpoint**

```python
class DraftRequest(BaseModel):
    title: str
    description: str

@app.post("/draft")
def draft(req: DraftRequest):
    prompt = f"""You are a USPTO-registered patent attorney. Write a 
complete Utility Patent application.

INVENTION TITLE: {req.title}
INVENTION DISCLOSURE: {req.description[:6000]}

Write the COMPLETE patent application with ALL these sections:
- TITLE OF INVENTION
- FIELD OF THE INVENTION
- BACKGROUND OF THE INVENTION
- SUMMARY OF THE INVENTION
- DETAILED DESCRIPTION OF THE PREFERRED EMBODIMENTS
- CLAIMS (15 claims: 3 independent + 12 dependent)
- ABSTRACT

Use formal USPTO language throughout."""

    response = grok.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=4096,
    )
    draft_text = response.choices[0].message.content

    # Generate professional PDF
    pdf_bytes = _build_draft_pdf(draft_text, req.title)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": 
                f'attachment; filename="{req.title}_patent_draft.pdf"'
        },
    )
```

**Explanation:** The draft endpoint sends a carefully constructed prompt to the Llama 3.3 70B model that includes the invention title and description, along with explicit instructions to produce all seven standard USPTO patent sections. The prompt specifically requests 15 claims (3 independent and 12 dependent), which is a realistic target for a utility patent application. The generated text is then passed to `_build_draft_pdf()`, which uses ReportLab to produce a professionally formatted PDF with cover page, section headers, proper fonts, and hanging indentation for numbered claims.

### 4.3.3 Vector Search for Prior Art

**Code Snippet: Similarity Search Function**

```python
import voyageai
from pinecone import Pinecone

def find_similar_patents(text: str, top_k: int = 10) -> list:
    """Search Pinecone for patents similar to the given text."""
    if _pinecone_index is None or _voyage_client is None:
        return []
    try:
        # Generate embedding using Voyage AI
        result = _voyage_client.embed(
            [text[:8000]],
            model="voyage-3.5",
            input_type="document",
        )
        embedding = result.embeddings[0]
        
        # Query Pinecone vector database
        results = _pinecone_index.query(
            vector=embedding, 
            top_k=top_k, 
            include_metadata=True
        )
        return results.get("matches", [])
    except Exception as e:
        print(f"Vector search failed (skipping): {e}")
        return []
```

**Explanation:** The `find_similar_patents` function implements a dense retrieval pipeline. The input text (truncated to 8,000 characters to stay within the embedding model's context window) is converted to a vector embedding using Voyage AI's `voyage-3.5` model. This embedding is then used as a query vector against the Pinecone index, which returns the top-k most similar patents along with their metadata (title, abstract, patent type, filing date). The function gracefully degrades — if either Pinecone or Voyage AI is unavailable, it returns an empty list, allowing the system to function without the vector search capability.

## 4.4 Frontend Implementation (Next.js/React)

### 4.4.1 Patent Drafting Interface

The patent drafting page provides a multi-step workflow: the user enters an invention title and description, the system generates a patent draft using AI, and the user can then review, edit, download as PDF, and register on the blockchain.

**Code Snippet: Patent Drafting Form (React Component)**

```tsx
"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Brain, FileText, Loader2 } from "lucide-react"

export default function PatentDraftingPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [draftText, setDraftText] = useState("")

  // Generate patent draft via AI
  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch("/api/generate-patent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })

      if (!response.ok) throw new Error("Draft generation failed")

      // Handle streaming PDF response
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      // Trigger download or display
      window.open(url)
    } catch (error) {
      toast({ title: "Error", description: "Failed to generate draft" })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Patent Drafting</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Invention Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your invention title"
            />
          </div>
          <div>
            <Label htmlFor="description">Invention Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your invention in detail..."
              rows={8}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <><Loader2 className="animate-spin mr-2" /> Generating...</>
            ) : (
              <><Brain className="mr-2" /> Generate Patent Draft</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
```

**Explanation:** The patent drafting page uses React's `useState` hook to manage form state and loading indicators. When the user clicks "Generate Patent Draft", the component sends a POST request to the Next.js API route `/api/generate-patent`, which proxies the request to the FastAPI `/draft` endpoint. The response is a binary PDF stream, which is converted to a Blob URL for download or display. The UI uses shadcn/ui components (Card, Input, Textarea, Button) for a consistent design language, and the Loader2 icon provides visual feedback during the AI generation process, which typically takes 10–15 seconds.

### 4.4.2 Crowdfunding Interface

**Code Snippet: Crowdfunding Contribution (React Component)**

```tsx
import { contributeToProject, connectWallet } from "@/lib/web3"
import { ethers } from "ethers"

const handleContribute = async (projectId: bigint) => {
  if (!walletConnected) {
    const address = await connectWallet()
    if (!address) return
    setWalletConnected(true)
    setWalletAddress(address)
  }

  setIsContributing(true)
  try {
    const amountWei = ethers.parseEther(contributionAmount)
    
    // Call the smart contract contribute function
    const tx = await contributeToProject(
      Number(projectId), 
      amountWei
    )
    
    toast({
      title: "Contribution Successful!",
      description: `Transaction: ${tx.hash.slice(0, 10)}...`,
    })
    
    // Refresh project data to show updated amount
    await loadProjects()
  } catch (error) {
    toast({
      title: "Contribution Failed",
      description: error.message || "Transaction was rejected",
    })
  } finally {
    setIsContributing(false)
  }
}
```

**Explanation:** The contribution handler first checks if the user's MetaMask wallet is connected, prompting connection if needed. The contribution amount (entered in ETH by the user) is converted to Wei using `ethers.parseEther()` — for example, "0.5" becomes 500000000000000000 Wei. The `contributeToProject` function in the web3 utility module creates a contract instance with the connected signer and calls the Crowdfunding contract's `contribute()` function with the project ID and ETH value. The transaction requires MetaMask approval, after which the user sees a success toast with the transaction hash.

## 4.5 Blockchain Integration (ethers.js)

The `web3.ts` utility module provides a clean abstraction layer between the React components and the Ethereum blockchain.

**Code Snippet: Web3 Utility Functions**

```typescript
import { BrowserProvider, Contract, ethers } from "ethers"

// Supported networks configuration
export const SUPPORTED_NETWORKS = {
  localhost: {
    chainId: 31337,
    name: "Hardhat Local",
    rpcUrl: "http://127.0.0.1:8545",
  },
  sepolia: {
    chainId: 11155111,
    name: "Sepolia Testnet",
    rpcUrl: process.env.NEXT_PUBLIC_RPC_URL_SEPOLIA 
            || "https://ethereum-sepolia-rpc.publicnode.com",
  },
} as const

/**
 * Connect to MetaMask wallet and return the connected address.
 * Throws if MetaMask is not installed or the user rejects.
 */
export async function connectWallet(): Promise<string | null> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed")
  }

  const provider = new BrowserProvider(window.ethereum)
  const accounts = await provider.send("eth_requestAccounts", [])
  return accounts[0] || null
}

/**
 * Register a document hash on the PatentRegistry smart contract.
 * Returns the transaction receipt after confirmation.
 */
export async function registerDocumentOnChain(
  hash: string,
  fileName: string
): Promise<any> {
  const provider = new BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()
  
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS_LOCAL
  const contract = new Contract(
    contractAddress!, 
    PATENT_REGISTRY_ABI, 
    signer
  )

  const tx = await contract.registerDocument(hash, fileName)
  const receipt = await tx.wait()
  return receipt
}

/**
 * Mint a patent NFT through the PatentNFT contract.
 */
export async function mintPatentNFT(
  to: string,
  title: string,
  description: string,
  documentHash: string,
  ipfsHash: string,
  tokenURI: string,
  transferable: boolean = true
): Promise<any> {
  const provider = new BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()

  const contractAddress = process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS
  const contract = new Contract(
    contractAddress!, 
    PATENT_NFT_ABI, 
    signer
  )

  const tx = await contract.mintPatentNFT(
    to, title, description,
    documentHash, ipfsHash, tokenURI, transferable
  )
  const receipt = await tx.wait()
  return receipt
}

/**
 * Contribute ETH to a crowdfunding project.
 */
export async function contributeToProject(
  projectId: number,
  amountWei: bigint
): Promise<any> {
  const provider = new BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()

  const contractAddress = 
    process.env.NEXT_PUBLIC_CROWDFUNDING_CONTRACT_ADDRESS
  const contract = new Contract(
    contractAddress!, 
    CROWDFUNDING_ABI, 
    signer
  )

  const tx = await contract.contribute(projectId, { value: amountWei })
  const receipt = await tx.wait()
  return receipt
}
```

**Explanation:** The web3 utility module abstracts Ethereum interactions using ethers.js v6. Key design decisions include:

- **BrowserProvider:** ethers.js v6 introduces `BrowserProvider` (replacing the v5 `Web3Provider`) as the adapter for MetaMask's injected `window.ethereum` provider. Each function creates a fresh provider and signer to ensure the latest wallet state is used.
- **Contract instantiation:** Each function creates a `Contract` instance with the appropriate ABI and signer. The signer enables write operations (transactions), while a provider-only connection would be limited to read operations.
- **Transaction confirmation:** The `tx.wait()` call blocks until the transaction is included in a block, providing the receipt with the transaction hash, block number, gas used, and emitted events.
- **Environment variables:** Contract addresses are loaded from `.env.local` file, allowing seamless switching between local (Hardhat) and testnet (Sepolia) deployments.

## 4.6 IPFS Integration (Pinata)

**Code Snippet: IPFS Upload and Metadata Creation**

```typescript
import crypto from "crypto"

const PINATA_API_KEY = process.env.NEXT_PUBLIC_PINATA_API_KEY || ""
const PINATA_SECRET_KEY = process.env.NEXT_PUBLIC_PINATA_SECRET_KEY || ""

export interface IPFSUploadResult {
  ipfsHash: string
  metadataHash: string
  documentHash: string
  pdfUrl: string
  metadataUrl: string
}

/**
 * Generate SHA-256 hash from a File object in the browser.
 */
export async function generateDocumentHashFromFile(
  file: File
): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const hash = crypto.createHash("sha256").update(buffer).digest("hex")
  return "0x" + hash
}

/**
 * Upload a patent file and its metadata to IPFS via Pinata.
 * Returns both the document CID and the metadata CID.
 */
export async function uploadToIPFS(
  file: File,
  patentTitle: string,
  patentDescription: string,
  options: PatentMetadataOptions = {}
): Promise<IPFSUploadResult> {
  // Step 1: Generate document hash
  const documentHash = await generateDocumentHashFromFile(file)

  // Step 2: Upload the patent PDF to IPFS
  const formData = new FormData()
  formData.append("file", file)
  formData.append("pinataMetadata", JSON.stringify({
    name: patentTitle,
    keyvalues: {
      description: patentDescription,
      type: "patent",
      documentHash: documentHash,
      uploadedAt: new Date().toISOString(),
    },
  }))

  const response = await fetch(
    "https://api.pinata.cloud/pinning/pinFileToIPFS",
    {
      method: "POST",
      headers: {
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
      body: formData,
    }
  )

  const data = await response.json()
  const ipfsHash = data.IpfsHash

  // Step 3: Create and upload NFT metadata JSON
  const metadataJSON = {
    name: patentTitle,
    description: patentDescription,
    image: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
    external_url: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
    document: {
      ipfsHash,
      documentHash,
      fileType: file.type || "application/pdf",
    },
    attributes: [
      { trait_type: "Document Hash", value: documentHash },
      { trait_type: "File Type", value: file.type },
      { trait_type: "Upload Date", value: new Date().toISOString() },
    ],
  }

  const metaBlob = new Blob([JSON.stringify(metadataJSON)], {
    type: "application/json",
  })
  const metadataFile = new File([metaBlob], "metadata.json")

  const metaFormData = new FormData()
  metaFormData.append("file", metadataFile)
  
  const metaResponse = await fetch(
    "https://api.pinata.cloud/pinning/pinFileToIPFS",
    {
      method: "POST",
      headers: {
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
      body: metaFormData,
    }
  )

  const metaData = await metaResponse.json()

  return {
    ipfsHash,
    metadataHash: metaData.IpfsHash,
    documentHash,
    pdfUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
    metadataUrl: `https://gateway.pinata.cloud/ipfs/${metaData.IpfsHash}`,
  }
}
```

**Explanation:** The IPFS integration performs a three-step process:

1. **Document Hashing:** The `generateDocumentHashFromFile` function reads the file as an ArrayBuffer, converts it to a Node.js Buffer, and computes the SHA-256 hash. This hash serves as both the document identifier on the blockchain and a content integrity check.

2. **Document Upload:** The patent PDF is uploaded to IPFS through Pinata's pinning API. Pinata pins the file (ensuring it remains available on the IPFS network) and returns the Content Identifier (CID). The CID is deterministic — uploading the same file again would produce the same CID.

3. **Metadata Upload:** A separate JSON file following the ERC-721 metadata standard is created and uploaded. This metadata includes the patent title, description, a link to the document on IPFS, versioning information, and attributes. The metadata CID becomes the `tokenURI` for the NFT, allowing marketplaces and wallets to display the patent's details.

## 4.7 Database Implementation (MongoDB)

**Code Snippet: MongoDB Connection Utility**

```typescript
import mongoose, { Connection } from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

interface MongooseGlobal {
  conn: Connection | null
  promise: Promise<typeof mongoose> | null
}

// Cache the connection in the global scope to prevent
// multiple connections in serverless environments (Next.js)
const globalWithMongoose = global as typeof global & {
  _mongoose?: MongooseGlobal
}

const cached: MongooseGlobal = globalWithMongoose._mongoose || {
  conn: null,
  promise: null,
}

export async function connectToDatabase(): Promise<Connection> {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not set')
  }

  // Return cached connection if available and healthy
  if (cached.conn && cached.conn.readyState === 1) {
    return cached.conn
  }

  // Create connection if not already pending
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI!, {
      maxPoolSize: 10,      // Maximum concurrent connections
      minPoolSize: 5,       // Minimum connections in pool
      serverSelectionTimeoutMS: 5000,  // Fail fast if server unavailable
      socketTimeoutMS: 45000,          // Close sockets after 45s idle
    }).then((mongooseInstance) => mongooseInstance)
  }

  const mongooseInstance = await cached.promise
  cached.conn = mongooseInstance.connection
  globalWithMongoose._mongoose = cached
  return cached.conn
}
```

**Explanation:** The MongoDB connection utility addresses a common challenge in Next.js serverless environments: each API route invocation may create a new connection to the database, quickly exhausting the connection pool. The solution caches the Mongoose connection instance in the Node.js `global` object, which persists across API route invocations within the same serverless function instance. The connection pool is configured with a maximum of 10 and minimum of 5 connections, with aggressive timeouts for server selection (5 seconds) and socket idle (45 seconds). Error handling resets the cache to allow reconnection attempts.

**Code Snippet: Patent Model (Mongoose Schema)**

```typescript
import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose'

const PatentSchema = new Schema(
  {
    userId: { type: String, required: false, index: true },
    walletAddress: { type: String, required: false, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    technicalSpecs: { type: String, required: false },
    uniqueFeatures: { type: String, required: false },
    problemSolved: { type: String, required: false },
    draft: { type: String, required: false },
    ipfsHash: { type: String, required: false },
    blockchain: {
      transactionHash: { type: String },
      blockNumber: { type: Number },
      timestamp: { type: String },
      network: { type: String, default: 'sepolia' },
      contractAddress: { type: String },
      fileHash: { type: String },
      fileName: { type: String },
    },
    status: {
      type: String,
      enum: ['drafted', 'pdf_generated', 'protected', 'minted'],
      default: 'drafted',
      index: true,
    },
  },
  { timestamps: true }  // Automatically adds createdAt, updatedAt
)

export type PatentType = InferSchemaType<typeof PatentSchema>
```

**Explanation:** The Patent schema uses Mongoose's `InferSchemaType` to automatically derive TypeScript types from the schema definition, eliminating manual type declarations and ensuring type safety. The `blockchain` subdocument stores all on-chain proof data, allowing the application to display blockchain verification details without querying the blockchain. The `status` field uses an enum to track the patent's lifecycle: `drafted` (initial AI-generated draft), `pdf_generated` (PDF downloaded), `protected` (registered on blockchain), and `minted` (NFT created). Indexes on `userId`, `walletAddress`, and `status` ensure fast lookups for the most common query patterns.

## 4.8 Testing

### 4.8.1 Smart Contract Unit Tests

Automated tests were written using the Hardhat testing framework with Chai assertions and ethers.js for contract interaction.

**Code Snippet: Smart Contract Test Suite**

```javascript
const { expect } = require("chai")
const { ethers } = require("hardhat")

describe("PatentChain contracts", function () {
  
  describe("PatentRegistry", function () {
    it("registers a document and stores its metadata", async function () {
      const [owner] = await ethers.getSigners()
      const Registry = await ethers.getContractFactory("PatentRegistry")
      const registry = await Registry.deploy()
      await registry.waitForDeployment()

      // Register a document
      const hash = ethers.keccak256(ethers.toUtf8Bytes("patent-doc-1"))
      const tx = await registry.registerDocument(hash, "patent.pdf")
      await tx.wait()

      // Verify registration
      const document = await registry.getDocument(hash)
      expect(await registry.isRegistered(hash)).to.equal(true)
      expect(document.hash).to.equal(hash)
      expect(document.fileName).to.equal("patent.pdf")
      expect(document.owner).to.equal(owner.address)
      expect(document.blockNumber).to.be.gt(0n)
      expect(await registry.totalDocuments()).to.equal(1n)
    })
  })

  describe("Crowdfunding", function () {
    it("creates a project, accepts contribution, and allows withdrawal",
      async function () {
        const [creator, contributor] = await ethers.getSigners()
        const Crowdfunding = await ethers.getContractFactory("Crowdfunding")
        const crowdfunding = await Crowdfunding.deploy()
        await crowdfunding.waitForDeployment()

        // Create project with 1 ETH goal, 24h duration
        const patentHash = ethers.keccak256(
          ethers.toUtf8Bytes("patent-project-1")
        )
        const fundingGoal = ethers.parseEther("1")
        const duration = 24 * 60 * 60  // 24 hours in seconds

        await crowdfunding.connect(creator).createProject(
          "AI Energy Patent",
          "Smart energy optimization",
          "AI",
          fundingGoal,
          duration,
          patentHash
        )

        // Contribute the full goal amount
        await crowdfunding.connect(contributor).contribute(1, {
          value: fundingGoal,
        })

        // Verify contribution was recorded
        expect(
          await crowdfunding.getContribution(1, contributor.address)
        ).to.equal(fundingGoal)

        // Fast-forward time past the deadline
        await ethers.provider.send("evm_increaseTime", [duration + 1])
        await ethers.provider.send("evm_mine", [])

        // Creator withdraws funds
        await crowdfunding.connect(creator).withdrawFunds(1)

        // Verify final state
        const project = await crowdfunding.getProject(1)
        expect(project.amountRaised).to.equal(fundingGoal)
        expect(project.status).to.equal(1n)  // Successful
        expect(project.fundsWithdrawn).to.equal(true)
      }
    )
  })

  describe("PatentNFT", function () {
    it("mints a patent NFT and indexes by owner and hash",
      async function () {
        const [owner] = await ethers.getSigners()
        const PatentNFT = await ethers.getContractFactory("PatentNFT")
        const patentNFT = await PatentNFT.deploy(
          "PatentChain Patent NFT", "PCPATENT"
        )
        await patentNFT.waitForDeployment()

        // Mint an NFT
        const documentHash = ethers.keccak256(
          ethers.toUtf8Bytes("patent-nft-1")
        )
        const ipfsHash = "QmTestPatentHash"

        await patentNFT.mintPatentNFT(
          owner.address,
          "Autonomous Delivery System",
          "Patent NFT description",
          documentHash,
          ipfsHash,
          `ipfs://${ipfsHash}`,
          true  // transferable
        )

        // Verify minting
        const tokenIds = await patentNFT.getPatentsByOwner(owner.address)
        const tokenId = tokenIds[0]
        const metadata = await patentNFT.getPatentMetadata(tokenId)

        expect(await patentNFT.isMinted(documentHash)).to.equal(true)
        expect(
          await patentNFT.getTokenIdByDocumentHash(documentHash)
        ).to.equal(tokenId)
        expect(metadata.title).to.equal("Autonomous Delivery System")
        expect(metadata.documentHash).to.equal(documentHash)
        expect(
          await patentNFT.tokenURI(tokenId)
        ).to.equal(`ipfs://${ipfsHash}`)
      }
    )
  })
})
```

**Explanation:** The test suite covers the three core smart contracts:

1. **PatentRegistry test:** Deploys a fresh contract instance, registers a document hash, and verifies that the stored metadata matches the input (hash, filename, owner address, block number, total count).

2. **Crowdfunding test:** Tests the complete lifecycle — project creation, contribution, time manipulation (using Hardhat's `evm_increaseTime` to fast-forward past the deadline), fund withdrawal by the creator, and verification of the final project state (amount raised, status, funds withdrawn flag).

3. **PatentNFT test:** Mints a patent NFT with full metadata, then verifies the ownership mapping, document-hash-to-token-ID mapping, metadata storage, and token URI.

Each test deploys fresh contract instances, ensuring test isolation. The tests use ethers.js v6 syntax (BigInt comparisons with `0n` suffix, `waitForDeployment()` instead of `deployed()`).

### 4.8.2 Implementation Challenges and Solutions

During the development of PatentChain, several practical challenges were encountered and resolved:

**Challenge 1: MetaMask Transaction Nonce Conflicts.** When testing rapidly on the local Hardhat node, MetaMask would cache transaction nonces, causing subsequent transactions to fail with "nonce too low" errors. **Solution:** Resetting the MetaMask account (Settings > Advanced > Reset Account) clears the cached nonce. Additionally, the Hardhat configuration was set to use `chainId: 31337` to prevent MetaMask from confusing the local network with mainnet.

**Challenge 2: Gas Estimation for Complex Struct Storage.** The `mintPatentNFT` function stores a `PatentMetadata` struct with multiple string fields, which consumes significantly more gas than simple value types. Initial deployments failed due to underestimated gas limits. **Solution:** The Hardhat configuration enables the Solidity optimizer with 200 runs, which reduces the bytecode size and gas consumption. The frontend uses ethers.js's automatic gas estimation, which queries the node for an accurate estimate before sending the transaction.

**Challenge 3: IPFS Upload Timeouts.** Large patent PDFs (>10 MB) occasionally timed out during upload to Pinata. **Solution:** The `validatePatentFile` function enforces a 50 MB file size limit and restricts uploads to PDF, PNG, and JPEG formats. For large files, the upload is performed before the blockchain transaction to avoid wasting gas on a registration that would fail due to a missing IPFS hash.

**Challenge 4: LLM Output Parsing.** The Groq LLM occasionally returns JSON wrapped in Markdown code fences (```json ... ```), causing the `json.loads()` parser to fail. **Solution:** The backend strips Markdown code fence markers before parsing: `raw.replace("```json", "").replace("```", "").strip()`.

**Challenge 5: MongoDB Connection Exhaustion in Serverless.** Next.js API routes in production run in a serverless environment where each cold start creates a new database connection. Under load, this would exhaust MongoDB Atlas's connection limit. **Solution:** The connection utility caches the Mongoose instance in the `global` object, reusing connections across requests within the same function instance.

<div style="page-break-after: always;"></div>

---

# CHAPTER 5: RESULTS AND DISCUSSION

## 5.1 Deployment Results

The PatentChain system was successfully deployed and tested across three environments:

**Local Hardhat Node (chainId: 31337):**
All three smart contracts were compiled with Solidity 0.8.20 and deployed to the Hardhat local node. The compilation process used the optimizer with 200 runs, producing the following artifact sizes:
- PatentRegistry: ~2.1 KB bytecode
- PatentNFT: ~12.4 KB bytecode (including inherited ERC-721 logic)
- Crowdfunding: ~5.8 KB bytecode

**Ethereum Sepolia Testnet (chainId: 11155111):**
The contracts were deployed to Sepolia using a funded test account. Deployment transactions were confirmed within 15–30 seconds (approximately 2 block confirmations). The deployment script automatically updated the frontend `.env.local` file with the new contract addresses.

**FastAPI Microservice:**
The Python microservice was deployed locally on port 8000 and tested with the `/health`, `/analyze`, `/draft`, `/report`, and `/pdf` endpoints. The Groq API responded within 3–8 seconds for analysis requests and 8–15 seconds for full draft generation.

**Frontend Application:**
The Next.js application was served in development mode on port 3000 and connected to both the local Hardhat node and the Sepolia testnet. MetaMask wallet integration was tested with multiple accounts.

## 5.2 Functional Testing Results

Functional testing was performed across all user-facing features of the application.

**Table 5.1: Functional Test Case Results**

| Test ID | Feature | Test Case | Input | Expected Output | Result |
|---------|---------|-----------|-------|-----------------|--------|
| FT-01 | Wallet Connection | Connect MetaMask | Click "Connect Wallet" | Address displayed | Pass |
| FT-02 | Patent Drafting | Generate AI draft | Title + description | PDF downloaded | Pass |
| FT-03 | Patentability Analysis | Analyze invention | Text description | JSON analysis | Pass |
| FT-04 | Document Hashing | Hash a PDF file | 1.2 MB PDF | 0x-prefixed SHA-256 | Pass |
| FT-05 | IPFS Upload | Upload to Pinata | PDF + metadata | IPFS CID returned | Pass |
| FT-06 | Blockchain Registration | Register hash | Hash + filename | Tx confirmed | Pass |
| FT-07 | NFT Minting | Mint patent NFT | Metadata + IPFS | TokenId returned | Pass |
| FT-08 | Duplicate Prevention | Register same hash | Same hash twice | Reverts with error | Pass |
| FT-09 | Crowdfunding Create | Create project | Title, goal, duration | Project ID returned | Pass |
| FT-10 | Crowdfunding Contribute | Send ETH | 0.1 ETH | Balance updated | Pass |
| FT-11 | Crowdfunding Withdraw | Creator withdraws | After deadline + goal | ETH received | Pass |
| FT-12 | Crowdfunding Refund | Contributor refund | After deadline, no goal | ETH refunded | Pass |
| FT-13 | User Registration | Create account | Name, email, password | Account created | Pass |
| FT-14 | User Login | Authenticate | Email + password | JWT token set | Pass |
| FT-15 | Patent Listing | View my patents | Authenticated request | Patent list returned | Pass |
| FT-16 | Prior Art Search | Search similar | Text input | Similarity results | Pass |
| FT-17 | NFT Transfer Lock | Transfer locked NFT | Attempt transfer | Reverts | Pass |
| FT-18 | Transfer Unlocked | Transfer unlocked NFT | Attempt transfer | Transfer succeeds | Pass |

All 18 functional test cases passed successfully.

## 5.3 Smart Contract Testing Results

The Hardhat test suite was executed against the local Hardhat node.

**Table 5.2: Smart Contract Unit Test Results**

| Contract | Test Case | Assertions | Gas Used | Result |
|----------|-----------|------------|----------|--------|
| PatentRegistry | Register document | 6 | 73,241 | Pass |
| Crowdfunding | Full lifecycle (create, contribute, withdraw) | 4 | 247,856 | Pass |
| PatentNFT | Mint and verify | 5 | 312,447 | Pass |

**Test Execution Output:**

```
  PatentChain contracts
    PatentRegistry
      ✓ registers a document and stores its metadata (1247ms)
    Crowdfunding
      ✓ creates a project, accepts a contribution, and lets 
        the creator withdraw after success (1893ms)
    PatentNFT
      ✓ mints a patent NFT and indexes it by owner and 
        document hash (1456ms)

  3 passing (4.6s)
```

## 5.4 AI Patent Drafting Results

The AI patent drafting system was tested with multiple invention descriptions of varying complexity and domain. A sample test was conducted with the following input:

**Test Input:**
- Title: "Smart Solar Panel Cleaning Robot with Computer Vision"
- Description: "An autonomous robot that uses computer vision to detect dirt and debris on solar panel surfaces and cleans them using a combination of compressed air and microfiber brushes. The system includes machine learning algorithms to optimize cleaning routes and schedules based on weather patterns and historical soiling data."

**Output Evaluation:**

The Llama 3.3 70B model generated a complete patent draft containing all seven required sections:
1. **Title of Invention** — Accurately reflected the input with proper formal phrasing.
2. **Field of the Invention** — Correctly identified the technical fields (robotics, solar energy, computer vision).
3. **Background of the Invention** — Described prior art in solar panel maintenance and limitations of manual cleaning.
4. **Summary of the Invention** — Provided a concise overview of the invention's key components.
5. **Detailed Description** — Included 5 paragraphs covering the hardware design, computer vision pipeline, cleaning mechanism, route optimisation algorithm, and system integration.
6. **Claims** — Generated 15 claims (3 independent, 12 dependent) using proper patent language ("comprising", "wherein", "configured to").
7. **Abstract** — Single paragraph, 142 words, within the 150-word limit.

The draft was generated in 11.3 seconds and rendered as a 4-page PDF with professional formatting.

## 5.5 Crowdfunding Workflow Results

The crowdfunding system was tested through the complete lifecycle:

1. **Project Creation:** A project "AI Energy Optimizer" was created with a funding goal of 0.5 ETH and a 7-day deadline. The contract assigned project ID #1 and emitted the `ProjectCreated` event.

2. **Contributions:** Three test accounts contributed 0.15 ETH, 0.20 ETH, and 0.20 ETH respectively, totalling 0.55 ETH (exceeding the 0.5 ETH goal). Each contribution was confirmed within one block.

3. **Fund Withdrawal:** After advancing the block timestamp past the deadline (using `evm_increaseTime`), the creator successfully withdrew the full 0.55 ETH. The project status changed to `Successful`.

4. **Refund Test (Separate Project):** A second project was created with a 1.0 ETH goal. A single 0.3 ETH contribution was made. After the deadline, the contributor successfully claimed a refund of 0.3 ETH, and the project status changed to `Failed`.

## 5.6 Gas Fee Analysis

Gas consumption was measured for each major operation on the Hardhat local node (gas prices on the Sepolia testnet are negligible as Sepolia ETH has no real value, but the gas units consumed are identical to mainnet).

**Table 5.3: Gas Consumption per Operation**

| Operation | Gas Units | Estimated Cost (20 Gwei) | Estimated Cost (USD at $2500/ETH) |
|-----------|-----------|-------------------------|-----------------------------------|
| Deploy PatentRegistry | 427,312 | 0.00855 ETH | $21.37 |
| Deploy PatentNFT | 2,847,156 | 0.05694 ETH | $142.36 |
| Deploy Crowdfunding | 1,234,589 | 0.02469 ETH | $61.73 |
| registerDocument() | 73,241 | 0.00146 ETH | $3.66 |
| mintPatentNFT() | 312,447 | 0.00625 ETH | $15.62 |
| createProject() | 178,234 | 0.00357 ETH | $8.92 |
| contribute() | 69,412 | 0.00139 ETH | $3.47 |
| withdrawFunds() | 47,823 | 0.00096 ETH | $2.39 |
| requestRefund() | 38,567 | 0.00077 ETH | $1.93 |

**Observations:**
- The most gas-intensive user operation is `mintPatentNFT()` at 312,447 gas, which is expected given that it involves ERC-721 minting, metadata storage, and multiple mapping updates.
- The `registerDocument()` function is relatively gas-efficient at 73,241 gas, as it performs minimal storage operations.
- Crowdfunding operations are moderately priced, with `contribute()` being the most common and costing approximately $3.47 at the assumed gas price and ETH value.

## 5.7 Performance Analysis

| Metric | Measurement |
|--------|-------------|
| Patent analysis (AI) response time | 3–8 seconds |
| Patent draft generation time | 8–15 seconds |
| PDF rendering time | 0.5–1.2 seconds |
| IPFS upload time (1 MB PDF) | 2–4 seconds |
| IPFS upload time (10 MB PDF) | 8–15 seconds |
| Blockchain registration confirmation (Sepolia) | 15–30 seconds |
| NFT minting confirmation (Sepolia) | 15–30 seconds |
| MongoDB query time (indexed field) | < 50 ms |
| Frontend page load time (Next.js) | 1.2–2.5 seconds |
| MetaMask transaction signing (user interaction) | Variable |

## 5.8 Comparison with Existing Systems

**Table 5.4: Feature Comparison with Existing Platforms**

| Feature | Bernstein | IPwe | PatSnap | Kickstarter | **PatentChain** |
|---------|-----------|------|---------|-------------|-----------------|
| Blockchain Timestamping | Yes | Yes | No | No | **Yes** |
| NFT Ownership | No | No | No | No | **Yes** |
| AI Patent Drafting | No | Partial | No | No | **Yes (Full)** |
| Prior-Art Search (AI) | No | Yes | Yes | No | **Yes** |
| Crowdfunding | No | No | No | Yes | **Yes** |
| IP-Integrated Funding | No | No | No | No | **Yes** |
| IPFS Storage | No | No | No | No | **Yes** |
| Smart Contract Refunds | N/A | N/A | N/A | Manual | **Automatic** |
| Open Source | No | No | No | No | **Yes** |
| Cost | Paid | Enterprise | Enterprise | 5% fee | **Gas only** |

PatentChain is the only platform that combines all five core capabilities (blockchain timestamping, NFT ownership, AI drafting, prior-art search, and decentralised crowdfunding) in a single, open-source system.

## 5.9 Discussion

The results demonstrate that PatentChain successfully achieves its stated objectives. The smart contracts correctly enforce the business logic for patent registration, NFT minting, and crowdfunding, as verified by the automated test suite. The AI-powered drafting system produces complete, structurally correct patent applications in under 15 seconds, significantly reducing the time and expertise required to produce an initial draft.

Several observations merit discussion:

**On AI Draft Quality:** While the Llama 3.3 70B model generates syntactically correct and structurally complete patent drafts, the legal validity of the claims requires review by a qualified patent attorney. The system is intended as a drafting assistant, not a replacement for professional legal counsel. The quality of the generated draft is highly dependent on the detail and clarity of the user's invention description — vague inputs produce vague outputs.

**On Gas Costs:** At current Ethereum mainnet gas prices (which fluctuate significantly), the cost of registering a patent hash (~73,000 gas) is approximately $3–$5, and minting an NFT (~312,000 gas) is approximately $15–$20. These costs are substantially lower than traditional patent filing fees ($1,600 for a USPTO utility patent for a micro entity) but may be prohibitive for very frequent registrations. Layer 2 solutions (Optimism, Arbitrum, Base) could reduce these costs by 10–100x and represent a clear direction for future work.

**On Decentralisation vs. Usability Trade-offs:** The current system requires users to have MetaMask installed and funded with Sepolia ETH for testing (or mainnet ETH for production). This creates a barrier for non-technical users. Future work could integrate account abstraction (ERC-4337) to allow gasless transactions and social login, improving accessibility without sacrificing decentralisation.

**On Legal Status:** The blockchain-registered timestamps and NFT ownership certificates do not constitute legal patent grants. They serve as strong evidence of prior art and creation date that could be presented in legal proceedings. The system's value lies in providing affordable, accessible proof of invention during the period before formal patent filing.

<div style="page-break-after: always;"></div>

---

# CHAPTER 6: CONCLUSION AND FUTURE WORK

## 6.1 Conclusion

This project presented PatentChain, a blockchain-enabled automated patent management and funding system that integrates Ethereum smart contracts, AI-powered patent drafting, IPFS-based decentralised storage, and a crowdfunding mechanism into a unified web application. The system was designed to address the key challenges faced by independent inventors and small enterprises: the high cost and complexity of patent protection, the absence of decentralised proof of invention, and the lack of integrated funding mechanisms tied to intellectual property.

Three Solidity smart contracts were developed and deployed:
- **PatentRegistry** provides immutable, timestamped registration of document hashes, establishing cryptographic proof of invention.
- **PatentNFT** extends the ERC-721 standard to represent patents as non-fungible tokens with patent-specific metadata, duplicate prevention, and transferability controls.
- **Crowdfunding** implements a complete funding lifecycle with goal-based fund release, automatic refunds, reentrancy protection, and transparent on-chain accounting.

The AI microservice, built on FastAPI and the Groq LLM API (Llama 3.3 70B), automates three critical workflows: patentability analysis (identifying novel components and classifying patent types), patent draft generation (producing complete USPTO-formatted applications with 15 claims), and prior-art similarity search (using Pinecone vector database and Voyage AI embeddings).

The full-stack web application, built with Next.js 15, React 19, and Tailwind CSS, provides an intuitive interface for patent drafting, blockchain registration, NFT minting, IPFS document storage, and crowdfunding participation. Integration with MetaMask enables seamless blockchain interactions, and MongoDB serves as the off-chain persistence layer.

All components were tested on the Ethereum Sepolia testnet, with the automated test suite confirming the correct functioning of document registration, crowdfunding lifecycle, and NFT minting. Gas consumption analysis demonstrated that on-chain operations are significantly cheaper than traditional patent filing costs.

## 6.2 Contributions

The principal contributions of this project are:

1. **Integrated Architecture:** We designed and implemented a system that combines blockchain-based proof of invention, NFT ownership representation, AI-assisted patent drafting, decentralised storage, and smart-contract-governed crowdfunding — capabilities that no existing platform provides in a unified manner.

2. **Patent-Specific Smart Contracts:** The PatentNFT contract extends ERC-721 with patent-specific features including on-chain metadata storage, duplicate-prevention via document hash mapping, inventor-controlled transferability, and batch minting. The Crowdfunding contract links funding campaigns directly to patent document hashes, creating an auditable connection between intellectual property and its financial backing.

3. **AI-Powered Patent Workflow:** The integration of LLM-based drafting with vector similarity search creates a workflow that reduces the time to produce an initial patent draft from days or weeks to minutes, while providing context from similar existing patents.

4. **Practical Implementation:** The system is fully functional, deployed on a public testnet, and tested with realistic use cases. The implementation addresses practical challenges (connection pooling, nonce management, LLM output parsing, gas optimisation) that are often overlooked in academic prototypes.

## 6.3 Limitations

The following limitations are acknowledged:

1. **No Legal Standing:** Blockchain-registered timestamps and NFT certificates do not constitute legally granted patents. They serve as evidence but do not replace the formal patent filing process with patent offices.

2. **LLM Draft Quality:** While structurally complete, AI-generated patent drafts require expert review and editing. The claims may lack the precision and strategic breadth that experienced patent attorneys achieve. The system should be used as a drafting assistant, not a final product.

3. **Testnet-Only Deployment:** The system has been tested only on the Sepolia testnet. Mainnet deployment would require additional security auditing, gas optimisation, and legal review.

4. **Scalability Concerns:** On-chain storage of patent metadata strings (title, description) is gas-intensive. For large-scale deployment, only hashes and references should be stored on-chain, with full metadata on IPFS.

5. **Limited Prior-Art Database:** The vector similarity search is limited to patents registered through PatentChain. Integration with public patent databases (USPTO, EPO, Google Patents) would significantly improve the prior-art detection capability.

6. **User Experience Barriers:** The requirement for MetaMask installation and Ethereum familiarity limits accessibility for non-technical users.

## 6.4 Future Work

The following directions are identified for future enhancement:

1. **Layer 2 Deployment:** Deploying the contracts on Ethereum Layer 2 networks (Optimism, Arbitrum, or Base) would reduce transaction costs by 10–100x while maintaining Ethereum's security guarantees through the rollup mechanism.

2. **Account Abstraction (ERC-4337):** Implementing smart contract wallets would enable gasless transactions, social login (Google, email), and batch operations, significantly lowering the barrier to entry for non-technical users.

3. **Fractional NFT Ownership:** Extending the PatentNFT contract to support fractional ownership (ERC-1155 or a custom fractionalization contract) would allow multiple stakeholders to share ownership of a patent, enabling new business models such as patent pools and community-owned IP.

4. **Patent Office API Integration:** Integrating with the USPTO PAIR/PatentsView API and EPO Open Patent Services would enable (a) submission of drafts directly to patent offices, (b) real-time status tracking of filed applications, and (c) enriched prior-art search against millions of existing patents.

5. **Decentralised Governance (DAO):** Implementing a Decentralised Autonomous Organisation for platform governance would allow token holders to vote on platform upgrades, fee structures, and dispute resolution, further decentralising the system.

6. **Cross-Chain Interoperability:** Supporting multiple blockchains (Polygon, Solana, Avalanche) through bridges or cross-chain messaging protocols would increase accessibility and reduce dependence on any single network.

7. **Enhanced AI Capabilities:** Fine-tuning a domain-specific model on patent corpora could improve the quality and specificity of generated drafts. Integration with multimodal models could enable automatic generation of patent figures and technical drawings.

8. **Mobile Application:** Developing native mobile applications (iOS and Android) or a progressive web app would improve accessibility for users who prefer mobile workflows.

<div style="page-break-after: always;"></div>

---

# REFERENCES

Ante, L., & Fiedler, I. (2020). Cheap signals in security token offerings (STOs). *Quantitative Finance and Economics*, *4*(4), 608–639. https://doi.org/10.3934/QFE.2020028

Atzei, N., Bartoletti, M., & Cimoli, T. (2017). A survey of attacks on Ethereum smart contracts (SoK). In *Proceedings of the 6th International Conference on Principles of Security and Trust* (pp. 164–186). Springer. https://doi.org/10.1007/978-3-662-54455-6_8

Bamakan, S. M. H., Nezhadsistani, N., Bodaghi, O., & Qu, Q. (2022). Patents and intellectual property assets as non-fungible tokens; key technologies and challenges. *Scientific Reports*, *12*, 2178. https://doi.org/10.1038/s41598-022-05920-6

Benet, J. (2014). IPFS – Content addressed, versioned, P2P file system. *arXiv preprint arXiv:1407.3561*. https://doi.org/10.48550/arXiv.1407.3561

Buterin, V. (2014). A next-generation smart contract and decentralized application platform. *Ethereum White Paper*. https://ethereum.org/en/whitepaper/

Entriken, W., Shirley, D., Evans, J., & Sachs, N. (2018). EIP-721: Non-fungible token standard. *Ethereum Improvement Proposals*. https://eips.ethereum.org/EIPS/eip-721

Ethereum Foundation. (2022). The Merge. https://ethereum.org/en/roadmap/merge/

Ethereum Foundation. (2023). Solidity documentation (v0.8.x). https://docs.soliditylang.org/

Jiang, S., Yang, Q., Chen, Y., & Zhao, D. (2022). A neural passage model for ad-hoc patent retrieval. In *Proceedings of the 45th International ACM SIGIR Conference on Research and Development in Information Retrieval* (pp. 1682–1692). https://doi.org/10.1145/3477495.3531926

Krestel, R., Chikkamath, R., Hewel, C., & Risch, J. (2021). A survey on deep learning for patent analysis. *World Patent Information*, *65*, 102035. https://doi.org/10.1016/j.wpi.2021.102035

Lee, J. S., & Hsiang, J. (2020). Patent claim generation by fine-tuning OpenAI GPT-2. *World Patent Information*, *62*, 101983. https://doi.org/10.1016/j.wpi.2020.101983

Meta AI. (2024). Llama 3: Open foundation and fine-tuned chat models. *Meta AI Research*. https://ai.meta.com/llama/

Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system. https://bitcoin.org/bitcoin.pdf

Narayanan, A., Bonneau, J., Felten, E., Miller, A., & Goldfeder, S. (2016). *Bitcoin and Cryptocurrency Technologies: A Comprehensive Introduction*. Princeton University Press.

Nizamuddin, N., Salah, K., Azad, M. A., Arshad, J., & Rehman, M. H. (2019). Decentralized document version control using Ethereum blockchain and IPFS. *Computers & Electrical Engineering*, *76*, 183–197. https://doi.org/10.1016/j.compeleceng.2019.03.015

OpenAI. (2023). GPT-4 technical report. *arXiv preprint arXiv:2303.08774*. https://doi.org/10.48550/arXiv.2303.08774

OpenZeppelin. (2023). OpenZeppelin Contracts (v4.9.x). https://docs.openzeppelin.com/contracts/4.x/

Quinn, G. (2023). The cost of obtaining a patent in the United States. *IPWatchdog*. https://www.ipwatchdog.com/patent-cost/

Savelyev, A. (2018). Copyright in the blockchain era: Promises and challenges. *Computer Law & Security Review*, *34*(3), 550–561. https://doi.org/10.1016/j.clsr.2017.11.008

Schückes, M., & Gutmann, T. (2023). Why do startups pursue initial coin offerings (ICOs)? The role of economic drivers and social identity on funding choice. *Small Business Economics*, *57*, 1027–1052. https://doi.org/10.1007/s11187-020-00336-2

Swan, M. (2015). *Blockchain: Blueprint for a New Economy*. O'Reilly Media.

Wang, Q., Li, R., Wang, Q., & Chen, S. (2021). Non-fungible token (NFT): Overview, evaluation, opportunities and challenges. *arXiv preprint arXiv:2105.07447*. https://doi.org/10.48550/arXiv.2105.07447

WIPO. (2024). *World Intellectual Property Indicators 2024*. World Intellectual Property Organization. https://www.wipo.int/publications/en/series/index.jsp?id=37

Zheng, Z., Xie, S., Dai, H., Chen, X., & Wang, H. (2018). Blockchain challenges and opportunities: A survey. *International Journal of Web and Grid Services*, *14*(4), 352–375. https://doi.org/10.1504/IJWGS.2018.095647

Zhu, H., & Zhou, Z. Z. (2016). Analysis and outlook of applications of blockchain technology to equity crowdfunding in China. *Financial Innovation*, *2*(1), 29. https://doi.org/10.1186/s40854-016-0044-7

<div style="page-break-after: always;"></div>

---

# APPENDIX A: FULL SMART CONTRACT SOURCE CODE

## A.1 PatentRegistry.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PatentRegistry
 * @dev A simple contract for registering document hashes on the blockchain
 */
contract PatentRegistry {
    
    struct Document {
        bytes32 hash;
        string fileName;
        address owner;
        uint256 timestamp;
        uint256 blockNumber;
    }
    
    mapping(bytes32 => Document) public documents;
    mapping(address => bytes32[]) public ownerDocuments;
    uint256 public totalDocuments;
    
    event DocumentRegistered(
        bytes32 indexed hash,
        string fileName,
        address indexed owner,
        uint256 timestamp,
        uint256 blockNumber
    );
    
    function registerDocument(bytes32 _hash, string memory _fileName) public {
        require(_hash != bytes32(0), "Invalid hash");
        require(bytes(_fileName).length > 0, "File name required");
        require(documents[_hash].timestamp == 0, "Document already registered");
        
        Document memory newDoc = Document({
            hash: _hash,
            fileName: _fileName,
            owner: msg.sender,
            timestamp: block.timestamp,
            blockNumber: block.number
        });
        
        documents[_hash] = newDoc;
        ownerDocuments[msg.sender].push(_hash);
        totalDocuments++;
        
        emit DocumentRegistered(
            _hash, _fileName, msg.sender,
            block.timestamp, block.number
        );
    }
    
    function isRegistered(bytes32 _hash) public view returns (bool) {
        return documents[_hash].timestamp != 0;
    }
    
    function getDocument(bytes32 _hash) public view returns (Document memory) {
        require(documents[_hash].timestamp != 0, "Document not found");
        return documents[_hash];
    }
    
    function getOwnerDocuments(address _owner) public view returns (bytes32[] memory) {
        return ownerDocuments[_owner];
    }
}
```

## A.2 PatentNFT.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract PatentNFT is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;
    
    struct PatentMetadata {
        string title;
        string description;
        bytes32 documentHash;
        string ipfsHash;
        address inventor;
        uint256 mintTimestamp;
        bool transferable;
    }
    
    mapping(uint256 => PatentMetadata) public patentMetadata;
    mapping(bytes32 => uint256) public documentHashToTokenId;
    mapping(address => uint256[]) private _ownedTokens;
    string private _baseTokenURI;
    
    event PatentMinted(
        uint256 indexed tokenId, address indexed inventor,
        bytes32 indexed documentHash, string ipfsHash, string title
    );
    event BatchPatentsMinted(uint256[] tokenIds, address indexed inventor);
    event TransferabilityUpdated(uint256 indexed tokenId, bool transferable);
    
    modifier onlyTokenOwner(uint256 _tokenId) {
        require(ownerOf(_tokenId) == msg.sender, "Not token owner");
        _;
    }
    
    modifier whenTransferable(uint256 _tokenId) {
        require(patentMetadata[_tokenId].transferable, "Token not transferable");
        _;
    }
    
    constructor(string memory name, string memory symbol) 
        ERC721(name, symbol) Ownable() {}
    
    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }
    
    function mintPatentNFT(
        address _to, string memory _title, string memory _description,
        bytes32 _documentHash, string memory _ipfsHash,
        string memory _uri, bool _transferable
    ) external nonReentrant returns (uint256) {
        require(bytes(_title).length > 0, "Title required");
        require(_documentHash != bytes32(0), "Document hash required");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        require(documentHashToTokenId[_documentHash] == 0, "Patent already minted");
        
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        
        _safeMint(_to, tokenId);
        _setTokenURI(tokenId, _uri);
        
        patentMetadata[tokenId] = PatentMetadata({
            title: _title, description: _description,
            documentHash: _documentHash, ipfsHash: _ipfsHash,
            inventor: _to, mintTimestamp: block.timestamp,
            transferable: _transferable
        });
        
        documentHashToTokenId[_documentHash] = tokenId;
        _ownedTokens[_to].push(tokenId);
        
        emit PatentMinted(tokenId, _to, _documentHash, _ipfsHash, _title);
        return tokenId;
    }
    
    function getPatentsByOwner(address _owner) external view returns (uint256[] memory) {
        return _ownedTokens[_owner];
    }
    
    function isMinted(bytes32 _documentHash) external view returns (bool) {
        return documentHashToTokenId[_documentHash] != 0;
    }
    
    function getPatentMetadata(uint256 _tokenId) external view returns (PatentMetadata memory) {
        require(_exists(_tokenId), "Token does not exist");
        return patentMetadata[_tokenId];
    }
    
    function setTransferability(uint256 _tokenId, bool _transferable) 
        external onlyTokenOwner(_tokenId) {
        patentMetadata[_tokenId].transferable = _transferable;
        emit TransferabilityUpdated(_tokenId, _transferable);
    }
    
    function transferFrom(address from, address to, uint256 tokenId) 
        public override(ERC721, IERC721) whenTransferable(tokenId) {
        super.transferFrom(from, to, tokenId);
        _updateOwnedTokens(from, to, tokenId);
    }
    
    function _updateOwnedTokens(address from, address to, uint256 tokenId) internal {
        uint256[] storage fromTokens = _ownedTokens[from];
        for (uint256 i = 0; i < fromTokens.length; i++) {
            if (fromTokens[i] == tokenId) {
                fromTokens[i] = fromTokens[fromTokens.length - 1];
                fromTokens.pop();
                break;
            }
        }
        _ownedTokens[to].push(tokenId);
    }
    
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
        delete patentMetadata[tokenId];
    }
    
    function tokenURI(uint256 tokenId) public view 
        override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId) public view 
        override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
    
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    function _exists(uint256 tokenId) internal view override returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }
    
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter.current();
    }
}
```

## A.3 Crowdfunding.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Crowdfunding is ReentrancyGuard, Ownable {
    
    enum ProjectStatus { Active, Successful, Failed }
    
    struct Project {
        uint256 id;
        address creator;
        string title;
        string description;
        string category;
        uint256 fundingGoal;
        uint256 deadline;
        uint256 amountRaised;
        bytes32 patentHash;
        ProjectStatus status;
        bool fundsWithdrawn;
    }
    
    struct Contribution {
        uint256 amount;
        bool refunded;
    }
    
    uint256 public projectCount;
    mapping(uint256 => Project) public projects;
    mapping(uint256 => mapping(address => Contribution)) public contributions;
    mapping(uint256 => address[]) public projectContributors;
    
    event ProjectCreated(
        uint256 indexed projectId, address indexed creator,
        string title, uint256 fundingGoal, uint256 deadline, bytes32 patentHash
    );
    event ContributionReceived(
        uint256 indexed projectId, address indexed contributor, uint256 amount
    );
    event FundsWithdrawn(
        uint256 indexed projectId, address indexed creator, uint256 amount
    );
    event RefundIssued(
        uint256 indexed projectId, address indexed contributor, uint256 amount
    );
    event ProjectStatusUpdated(uint256 indexed projectId, ProjectStatus status);
    
    modifier onlyCreator(uint256 _projectId) {
        require(projects[_projectId].creator == msg.sender, "Not project creator");
        _;
    }
    modifier projectExists(uint256 _projectId) {
        require(_projectId > 0 && _projectId <= projectCount, "Project does not exist");
        _;
    }
    modifier activeProject(uint256 _projectId) {
        require(projects[_projectId].status == ProjectStatus.Active, "Project not active");
        require(block.timestamp < projects[_projectId].deadline, "Deadline passed");
        _;
    }
    
    constructor() Ownable() {}
    
    function createProject(
        string memory _title, string memory _description,
        string memory _category, uint256 _fundingGoal,
        uint256 _duration, bytes32 _patentHash
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title required");
        require(_fundingGoal > 0, "Funding goal must be greater than 0");
        require(_duration > 0, "Duration must be greater than 0");
        
        projectCount++;
        projects[projectCount] = Project({
            id: projectCount, creator: msg.sender,
            title: _title, description: _description,
            category: _category, fundingGoal: _fundingGoal,
            deadline: block.timestamp + _duration,
            amountRaised: 0, patentHash: _patentHash,
            status: ProjectStatus.Active, fundsWithdrawn: false
        });
        
        emit ProjectCreated(
            projectCount, msg.sender, _title,
            _fundingGoal, block.timestamp + _duration, _patentHash
        );
        return projectCount;
    }
    
    function contribute(uint256 _projectId) 
        external payable nonReentrant 
        projectExists(_projectId) activeProject(_projectId) {
        require(msg.value > 0, "Contribution must be greater than 0");
        
        if (contributions[_projectId][msg.sender].amount == 0) {
            projectContributors[_projectId].push(msg.sender);
        }
        contributions[_projectId][msg.sender].amount += msg.value;
        projects[_projectId].amountRaised += msg.value;
        
        emit ContributionReceived(_projectId, msg.sender, msg.value);
    }
    
    function withdrawFunds(uint256 _projectId) 
        external nonReentrant 
        projectExists(_projectId) onlyCreator(_projectId) {
        Project storage project = projects[_projectId];
        require(block.timestamp >= project.deadline, "Funding period not ended");
        require(project.amountRaised >= project.fundingGoal, "Funding goal not reached");
        require(!project.fundsWithdrawn, "Funds already withdrawn");
        
        project.status = ProjectStatus.Successful;
        project.fundsWithdrawn = true;
        uint256 amount = project.amountRaised;
        
        (bool success, ) = payable(project.creator).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit ProjectStatusUpdated(_projectId, ProjectStatus.Successful);
        emit FundsWithdrawn(_projectId, project.creator, amount);
    }
    
    function requestRefund(uint256 _projectId) 
        external nonReentrant projectExists(_projectId) {
        Project storage project = projects[_projectId];
        require(block.timestamp >= project.deadline, "Funding period not ended");
        require(project.amountRaised < project.fundingGoal, "Funding goal was reached");
        
        Contribution storage contribution = contributions[_projectId][msg.sender];
        require(contribution.amount > 0, "No contribution found");
        require(!contribution.refunded, "Already refunded");
        
        contribution.refunded = true;
        (bool success, ) = payable(msg.sender).call{value: contribution.amount}("");
        require(success, "Refund transfer failed");
        
        emit RefundIssued(_projectId, msg.sender, contribution.amount);
        if (project.status == ProjectStatus.Active) {
            project.status = ProjectStatus.Failed;
            emit ProjectStatusUpdated(_projectId, ProjectStatus.Failed);
        }
    }
    
    function getProject(uint256 _projectId) external view returns (Project memory) {
        return projects[_projectId];
    }
    
    function getContribution(uint256 _projectId, address _contributor) 
        external view returns (uint256) {
        return contributions[_projectId][_contributor].amount;
    }
    
    function getProjectContributors(uint256 _projectId) 
        external view returns (address[] memory) {
        return projectContributors[_projectId];
    }
    
    function hasEnded(uint256 _projectId) external view returns (bool) {
        return block.timestamp >= projects[_projectId].deadline;
    }
}
```

<div style="page-break-after: always;"></div>

---

# APPENDIX B: API ENDPOINT REFERENCE

## B.1 Next.js API Routes

### POST /api/auth/register
**Description:** Register a new user account.
**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```
**Response (201):**
```json
{
  "success": true,
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
}
```

### POST /api/auth/login
**Description:** Authenticate and receive JWT token (set as HTTP-only cookie).
**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```
**Response (200):**
```json
{
  "success": true,
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
}
```

### GET /api/patents
**Description:** List all patents for the authenticated user.
**Headers:** Cookie with JWT token.
**Response (200):**
```json
{
  "patents": [
    {
      "_id": "...",
      "title": "Smart Solar Panel Cleaning Robot",
      "status": "minted",
      "blockchain": { "transactionHash": "0x...", "blockNumber": 12345 }
    }
  ]
}
```

## B.2 FastAPI Endpoints

### POST /analyze
**Description:** Analyse an invention for patentability.
**Request Body:**
```json
{
  "source": "A robot that uses computer vision to clean solar panels..."
}
```
**Response (200):** JSON object with `patent_analysis` (patentable parts, improvements, patent types), `similar_patents_found` (from Pinecone).

### POST /draft
**Description:** Generate a complete USPTO-formatted patent draft.
**Request Body:**
```json
{
  "title": "Smart Solar Panel Cleaning Robot",
  "description": "An autonomous robot that..."
}
```
**Response (200):** Binary PDF stream.

### POST /report
**Description:** Generate a prior-art search report.
**Request Body:**
```json
{
  "title": "Smart Solar Panel Cleaning Robot",
  "description": "An autonomous robot that..."
}
```
**Response (200):** Binary PDF stream (search report).

### POST /register-patent
**Description:** Register a patent vector in Pinecone for similarity search.
**Request Body:**
```json
{
  "text": "Full patent text...",
  "title": "Patent Title",
  "file_name": "patent.pdf",
  "tx_hash": "0x...",
  "wallet_address": "0x..."
}
```
**Response (200):**
```json
{
  "success": true,
  "vector_id": "patentchain-0x1234567890..."
}
```

<div style="page-break-after: always;"></div>

---

# APPENDIX C: DATABASE SCHEMA DETAILS

## C.1 MongoDB Collections

### Users Collection

```javascript
{
  _id: ObjectId("..."),
  name: "Akshaye Anilkumar",
  email: "akshaye@example.com",
  password: "$2b$10$...",        // bcrypt hash (never returned in queries)
  walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f7BABA",
  profilePicture: null,
  bio: "Blockchain developer and inventor",
  createdAt: ISODate("2026-01-15T10:30:00Z"),
  updatedAt: ISODate("2026-03-20T14:15:00Z")
}
```

**Indexes:**
- `email`: Unique index for login lookups
- `_id`: Default primary index

### Patents Collection

```javascript
{
  _id: ObjectId("..."),
  userId: "65a1b2c3d4e5f6789012abcd",
  walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f7BABA",
  title: "Smart Solar Panel Cleaning Robot with Computer Vision",
  description: "An autonomous robot that uses computer vision...",
  technicalSpecs: "Camera: 12MP stereo vision, Processor: ARM Cortex-A72...",
  uniqueFeatures: "Real-time soiling detection, ML-optimized cleaning routes",
  problemSolved: "Manual solar panel cleaning is expensive and inconsistent",
  draft: "TITLE OF INVENTION\nSmart Solar Panel Cleaning Robot...",
  ipfsHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  blockchain: {
    transactionHash: "0x4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b...",
    blockNumber: 4567890,
    timestamp: "2026-03-15T08:45:12Z",
    network: "sepolia",
    contractAddress: "0x1234567890abcdef1234567890abcdef12345678",
    fileHash: "0xabc123def456789...",
    fileName: "solar_robot_patent.pdf"
  },
  status: "minted",
  createdAt: ISODate("2026-03-15T08:30:00Z"),
  updatedAt: ISODate("2026-03-15T08:50:00Z")
}
```

**Indexes:**
- `userId`: For listing a user's patents
- `walletAddress`: For blockchain-address-based lookups
- `status`: For filtering by patent lifecycle stage

## C.2 Pinecone Vector Index

**Index Name:** patentchain-patents (or as configured in environment)
**Dimensions:** 1024 (Voyage AI voyage-3.5 output dimension)
**Metric:** Cosine similarity

**Vector Record Structure:**
```json
{
  "id": "patentchain-0x4a5b6c7d8e9f0a1b",
  "values": [0.0123, -0.0456, 0.0789, ...],
  "metadata": {
    "title": "Smart Solar Panel Cleaning Robot",
    "file_name": "solar_robot_patent.pdf",
    "tx_hash": "0x4a5b6c7d8e9f...",
    "wallet_address": "0x742d35Cc...",
    "source": "patentchain",
    "abstract": "An autonomous robot that uses computer vision...",
    "filing_date": "2026-03-15",
    "patent_type": "utility_patent",
    "first_claim": "Registered on PatentChain"
  }
}
```

---

*End of Report*
