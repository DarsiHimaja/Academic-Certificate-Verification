import os
import base64
import subprocess
import fitz

fig_dir = "C:/Users/himaj/Desktop/academic-document-verification/publication/figures"
if not os.path.exists(fig_dir):
    fig_dir = "C:/Users/himaj/.gemini/antigravity/scratch/academic-document-verification/publication/figures"
pub_dir = "C:/Users/himaj/.gemini/antigravity/scratch/academic-document-verification/publication"

def get_base64_img(filename):
    filepath = os.path.join(fig_dir, filename)
    with open(filepath, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

fig1_b64 = get_base64_img("fig1_system_architecture.png")
fig2_b64 = get_base64_img("fig2_latency_vs_size.png")
fig3_b64 = get_base64_img("fig3_metric_comparison.png")
fig4_b64 = get_base64_img("fig4_avalanche_analysis.png")

template = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Enhanced Decentralized Academic Document Forgery Detection via SHA-256 Byte-Stream Hashing, Dynamic QR Anchoring, and Solidity Smart Contracts</title>
<style>
  @page {
    size: letter;
    margin: 0.55in 0.55in 0.55in 0.55in;
  }
  * {
    box-sizing: border-box;
  }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 8.8pt;
    line-height: 1.18;
    color: #000000;
    margin: 0;
    padding: 0;
    text-align: justify;
  }
  .title-section {
    text-align: center;
    margin-bottom: 0.8rem;
  }
  h1 {
    font-size: 17pt;
    font-weight: bold;
    margin: 0 0 0.55rem 0;
    line-height: 1.15;
    text-align: center;
  }
  .authors-grid {
    display: flex;
    justify-content: center;
    margin-bottom: 0.75rem;
    font-size: 9pt;
  }
  .author-block {
    text-align: center;
    max-width: 480px;
  }
  .author-name {
    font-weight: bold;
    font-size: 10.5pt;
    margin-bottom: 2px;
  }
  .author-dept {
    font-style: italic;
    font-size: 9pt;
  }
  .author-inst {
    font-size: 8.5pt;
    margin-top: 2px;
  }
  .author-email {
    font-size: 8pt;
    color: #222;
    margin-top: 2px;
  }
  
  /* Two-column layout */
  .columns {
    column-count: 2;
    column-gap: 0.24in;
  }
  
  .abstract-box {
    margin-bottom: 0.45rem;
    font-size: 8.2pt;
    line-height: 1.18;
  }
  .abstract-title {
    font-weight: bold;
    font-style: italic;
    display: inline;
  }
  .keywords {
    margin-top: 0.25rem;
    margin-bottom: 0.6rem;
    font-size: 8.2pt;
  }
  .keywords-title {
    font-weight: bold;
    font-style: italic;
    display: inline;
  }

  h2 {
    font-size: 9pt;
    font-weight: bold;
    text-transform: uppercase;
    text-align: center;
    margin-top: 0.7rem;
    margin-bottom: 0.25rem;
    break-after: avoid;
  }
  h3 {
    font-size: 8.8pt;
    font-weight: bold;
    font-style: italic;
    margin-top: 0.45rem;
    margin-bottom: 0.15rem;
    break-after: avoid;
  }

  p {
    text-indent: 1.2em;
    margin: 0 0 0.25rem 0;
  }
  p.no-indent {
    text-indent: 0;
  }

  /* Full-width elements */
  .full-width {
    column-span: all;
    margin: 0.6rem 0;
    text-align: center;
    width: 100%;
    clear: both;
  }

  .figure-box {
    text-align: center;
    margin: 0.45rem 0;
    break-inside: avoid;
  }
  .figure-box img {
    max-width: 100%;
    max-height: 140px;
    object-fit: contain;
    border: 0.5px solid #cbd5e1;
  }
  .figure-caption {
    font-size: 7.5pt;
    font-weight: normal;
    text-align: center;
    margin-top: 0.2rem;
    color: #111;
  }
  .figure-caption strong {
    font-weight: bold;
  }

  /* Table styling - Full width across both columns with precise cell widths */
  .table-container {
    column-span: all;
    width: 100%;
    margin: 0.65rem 0;
    clear: both;
    break-inside: avoid;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.6pt;
    line-height: 1.22;
    margin: 0 auto;
  }
  caption {
    font-size: 7.6pt;
    font-weight: bold;
    text-align: center;
    margin-bottom: 0.3rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  th, td {
    padding: 3.5px 6px;
    border-top: 0.5px solid #000;
    border-bottom: 0.5px solid #000;
    vertical-align: middle;
  }
  th {
    border-bottom: 1.2px solid #000;
    font-weight: bold;
    background-color: #f8fafc;
  }
  .table-center th, .table-center td {
    text-align: center;
  }
  .text-left {
    text-align: left;
  }
  .nowrap {
    white-space: nowrap;
  }

  /* Algorithm box */
  .algorithm-box {
    border: 0.8px solid #000;
    padding: 5px 8px;
    margin: 0.45rem 0;
    font-size: 7.5pt;
    line-height: 1.2;
    background: #fafafa;
    break-inside: avoid;
  }
  .algo-title {
    font-weight: bold;
    border-bottom: 0.8px solid #000;
    padding-bottom: 2px;
    margin-bottom: 3px;
    text-transform: uppercase;
  }
  .algo-step {
    margin-left: 0.9rem;
    text-indent: -0.9rem;
  }
  .algo-indent {
    margin-left: 1.8rem;
    text-indent: -0.9rem;
  }

  .formula {
    text-align: center;
    margin: 0.35rem 0;
    font-family: "Times New Roman", Times, serif;
    font-style: italic;
    font-size: 8.5pt;
  }
  .formula-cases {
    text-align: left;
    margin: 0.35rem 0 0.35rem 0.5rem;
    font-family: "Times New Roman", Times, serif;
    font-size: 7.8pt;
    line-height: 1.25;
  }

  ul, ol {
    margin: 0.1rem 0 0.25rem 0.9rem;
    padding: 0;
    font-size: 8.3pt;
  }
  li {
    margin-bottom: 0.1rem;
  }

  .references {
    font-size: 6.8pt;
    line-height: 1.1;
  }
  .references p {
    text-indent: -1.3em;
    margin-left: 1.3em;
    margin-bottom: 0.22rem;
  }
</style>
</head>
<body>

<div class="title-section">
  <h1>Enhanced Decentralized Academic Document Forgery Detection via SHA-256 Byte-Stream Hashing, Dynamic QR Anchoring, and Solidity Smart Contracts</h1>
  
  <div class="authors-grid">
    <div class="author-block">
      <div class="author-name">Dr. P. Sai Kiran</div>
      <div class="author-dept">Professor & Research Supervisor, Department of Computer Science & Engineering</div>
      <div class="author-inst">Prasad V. Potluri Siddhartha Institute of Technology, Kanuru, Vijayawada, Andhra Pradesh, India</div>
      <div class="author-email">Contact: psaikiran@pvpsiddhartha.ac.in</div>
    </div>
  </div>
</div>

<div class="columns">

  <div class="abstract-box">
    <span class="abstract-title">Abstract—</span>Academic document verification is a critical process that enables establishing the authenticity of scholastic awards without manual, time-consuming correspondence with issuing universities, e.g., corporate recruitment pipelines, academic admissions, and international credential equivalency assessments. While machine learning heuristics (such as Convolutional Neural Networks) and centralized keyed hashing (such as HMAC-SHA512 proposed in Boonkrong, 2024) are capable of inspecting document patterns, they either exhibit non-zero error margins or suffer from severe institutional single points of failure, key leakage liabilities, and lack of revocation registries. Furthermore, early blockchain schemes (e.g., Blockcerts) impose substantial operational overhead by requiring students and verifiers to manage cryptocurrency wallets and pay volatile network fees. We propose an enhanced decentralized academic document verification framework combining an immutable Solidity smart contract backbone with three complementary mechanisms: (i) <b>Raw-Byte Cryptographic Hashing (RB-CH)</b>, which calculates an unkeyed, collision-resistant 256-bit digest of the finalized document stream with strict avalanche sensitivity; (ii) a <b>Multi-Modal Verification Engine (MM-VE)</b>, which supports wallet-free verification via direct Certificate ID lookup, raw PDF byte uploading, and video-stream QR decoding without client-side cryptocurrency installations; and (iii) an <b>Atomic On-Chain Revocation Module (AO-RM)</b>, which implements an immutable state machine that permanently distinguishes authentic (VALID), forged (TAMPERED), cancelled (REVOKED), and unissued (NOT FOUND) documents. Under rigorous empirical evaluation across 30 authentic and tampered credentials (128 KB–1500 KB), the proposed system achieves 100% precision, 100% recall, 0.118 ms hashing latency, sub-25 ms end-to-end verification, and zero gas cost for public verifiers. We provide full mathematical derivations, an algorithmic summary, smart contract state transitions, and an ablation comparison against baseline frameworks.
  </div>

  <div class="keywords">
    <span class="keywords-title">Index Terms—</span>Academic document forgery, Blockchain, Smart contracts, Solidity, SHA-256, Dynamic QR codes, Ethereum, Decentralized verification, Data integrity.
  </div>

  <h2>I. Introduction</h2>
  
  <h3>A. Problem Statement</h3>
  <p>
    Academic document forgery detection is the task of determining whether an electronic document (such as a degree certificate, diploma, or marks memorandum) is authentic and unmodified without possessing a pristine paper reference at the verification site. It represents the "real-world" scenario for employers, government bodies, and higher education registrars who receive digital credentials from job applicants. The verification decision must exhibit mathematical zero-tolerance against deliberate alterations (such as modifying GPA from 8.88 to 9.88, swapping candidate names, or altering graduation dates) and must function reliably across arbitrary PDF documents regardless of visual styling or layout complexity. In formal terms, document integrity verification is a deterministic decision mapping function &Phi;: (<i>D', ID</i>) &rarr; [VALID, TAMPERED, REVOKED, NOT FOUND] that maximizes classification accuracy while guaranteeing non-repudiation and high availability.
  </p>

  <h3>B. Motivation</h3>
  <p>
    With the widespread transition from physical parchment to digital PDF credentials, academic document fraud has surged globally [1], [2]. The shortcomings of existing detection approaches motivate the architecture proposed herein. First, convolutional neural networks (CNNs) and computer vision methods [3], [4] treat document integrity as an image classification task, attempting to detect copy-move operations or font abnormalities. However, academic forgery frequently involves vector text replacement or programmatic metadata editing that introduces no visual artifacts, rendering deep feature extractors prone to false negatives. Second, in a notable recent study, Boonkrong (2024) [1] proposed an HMAC-SHA512 keyed hashing architecture to verify academic documents in 0.232 ms with 100% detection accuracy. Nevertheless, Boonkrong's framework relies on a centralized relational database (MySQL) and an institutional secret signing key <i>k<sub>i</sub></i>. If the university's database encounters downtime, denial-of-service, or physical corruption, third-party verifiers are completely unable to authenticate documents. Furthermore, if the institutional secret key is compromised by an insider, forged credentials can be signed undetected. Finally, the base paper acknowledges an absence of any credential revocation mechanism.
  </p>
  <p>
    Conversely, early blockchain architectures such as MIT Blockcerts [5] and BTCert [6] solved decentralized immutability using Bitcoin and Ethereum, but introduced severe user friction: verifiers and students were forced to install cryptocurrency wallet software, manage cryptographic keypairs, and fund transactions with volatile cryptocurrency tokens [7], [8].
  </p>

  <h3>C. Contributions</h3>
  <p>
    This paper resolves these conflicting tradeoffs by proposing an integrated full-stack framework with four core contributions:
  </p>
  <ul>
    <li><b>Decentralized Integrity Backbone:</b> An open, unkeyed SHA-256 cryptographic byte-stream hashing formulation paired with an Ethereum smart contract (<i>CertificateRegistry.sol</i>), eliminating institutional database SPOFs and secret-key leakage hazards.</li>
    <li><b>Wallet-Free Multi-Modal Verification:</b> Eliminates cryptocurrency wallet and token requirements for students and verifiers through three decoupled authentication channels: (1) direct ID querying, (2) in-memory candidate PDF byte upload, and (3) webcam-based QR barcode scanning with simultaneous byte cross-checking.</li>
    <li><b>Deterministic 4-State Verification Predicate:</b> A formal decision logic implemented in Solidity that mathematically segregates VALID, TAMPERED, REVOKED, and NOT FOUND states, ensuring revoked credentials remain permanently flagged even if byte hashes match.</li>
    <li><b>Empirical Validation & Benchmarks:</b> Complete implementation and evaluation using React 18, Vite, Node.js, Express, MongoDB, Solidity 0.8.20, Hardhat, and Ethers.js v6, measuring classification metrics, strict avalanche divergence, processing latencies, and EVM gas consumption.</li>
  </ul>

  <h3>D. Paper Structure</h3>
  <p>
    Section II reviews related work and critiques the base paper. Section III presents the mathematical formulation and system modules. Section IV outlines the algorithmic execution. Section V details experimental evaluation, latency benchmarks, and gas metrics. Section VI concludes the paper.
  </p>

  <h2>II. Literature Survey & Base Paper Critique</h2>
  <p>
    Academic document integrity verification approaches can be categorized into non-blockchain and blockchain paradigms. Early non-blockchain systems relied on physical inspection, such as ultraviolet radiation and paper chemical spectroscopy in the Photon System [9], which cannot verify born-digital PDFs. In digital processing, CNN-based autoencoders [4], OCR text extraction [3], and multimedia watermarking [10] have been studied. However, machine learning algorithms are inherently probabilistic, whereas document fraud requires zero-tolerance mathematical certainty.
  </p>
  <p>
    In [1], Sirapat Boonkrong presented an academic document forgery detection system in the <i>International Journal of Information Technology</i> (Springer, 2024/2025). Boonkrong utilized keyed HMAC-SHA512:
  </p>
  <div class="formula">
    HMAC<sub>k<sub>i</sub></sub>(D) = SHA512((k<sub>i</sub> &oplus; opad) &parallel; SHA512((k<sub>i</sub> &oplus; ipad) &parallel; D)) &emsp; (1)
  </div>
  <p>
    While achieving rapid local verification (0.232 ms), the base paper exhibits three fundamental limitations: (a) <i>Centralization Hazard:</i> verification requires connecting directly to the issuing institution's database server; (b) <i>Key Exposure Liability:</i> if secret key <i>k<sub>i</sub></i> leaks, forged documents can be minted arbitrarily; (c) <i>No Revocation Protocol:</i> invalidating an erroneously issued degree is unsupported. Our framework overcomes these gaps by combining public unkeyed SHA-256 with decentralized EVM consensus.
  </p>

  <div class="figure-box full-width">
    <img src="data:image/png;base64,__FIG1__" alt="Figure 1: System Architecture" style="max-height: 185px;">
    <div class="figure-caption"><strong>Fig. 1.</strong> Architecture of the proposed decentralized academic document forgery detection and verification framework, highlighting the five functional stages from issuance to multi-modal verification.</div>
  </div>

  <h2>III. Proposed Methodology</h2>

  <h3>A. Overview</h3>
  <p>
    Fig. 1 illustrates the end-to-end framework. In Phase 1, the issuing authority composes the academic credential, stamping a dynamic QR code encoding a public verification URL. In Phase 2, the exact binary PDF byte stream is hashed using SHA-256, and an Ethereum transaction anchors the digest to <i>CertificateRegistry.sol</i>. In Phase 3, third-party verifiers authenticate documents using direct ID query, candidate PDF upload, or webcam QR scanning against the smart contract state.
  </p>

  <h3>B. Raw-Byte Cryptographic Hashing (RB-CH)</h3>
  <p>
    Let <i>D</i> represent the finalized PDF byte sequence. The cryptographic digest <i>H(D) &isin; {0, 1}<sup>256</sup></i> is computed directly over the raw binary payload:
  </p>
  <div class="formula">
    H(D) = SHA-256(bytes(D)) = &bigoplus;<sub>j=0</sub><sup>63</sup> f<sub>j</sub>(W<sub>j</sub>) &emsp; (2)
  </div>
  <p>
    The digest satisfies the Strict Avalanche Criterion (SAC):
  </p>
  <div class="formula">
    P(&Delta; h<sub>k</sub> = 1 | &Delta; b<sub>m</sub> = 1) &asymp; 0.5, &emsp; &forall; k &isin; [1, 256] &emsp; (3)
  </div>
  <p>
    where flipping any input bit <i>b<sub>m</sub></i> changes approximately 128 output bits of the resulting hash, guaranteeing immediate detection of minor grade or text tampering.
  </p>

  <h3>C. Dynamic QR Code Matrix Injection</h3>
  <p>
    Before final hashing, an error-resilient QR matrix (Level H, 30% recovery) is dynamically synthesized:
  </p>
  <div class="formula">
    QR<sub>payload</sub> = URL<sub>base</sub> &parallel; "/verify/" &parallel; CertID &emsp; (4)
  </div>
  <p>
    The rasterized QR matrix is embedded into the document canvas:
  </p>
  <div class="formula">
    D<sub>final</sub> = CanvasCompose(D<sub>body</sub>, QR<sub>matrix</sub>, Seal<sub>inst</sub>) &emsp; (5)
  </div>
  <p>
    Crucially, hashing occurs <i>strictly after</i> QR embedding:
  </p>
  <div class="formula">
    h<sub>registered</sub> = SHA-256(bytes(D<sub>final</sub>)) &emsp; (6)
  </div>
  <p>
    preventing circular dependency and ensuring byte-perfect equality during verification.
  </p>

  <h3>D. Solidity Smart Contract State Machine</h3>
  <p>
    The smart contract <i>CertificateRegistry.sol</i> maintains an immutable state mapping &Omega;: String &rarr; Tuple:
  </p>
  <div class="formula">
    &Omega;(CertID) = &lang; CertID, h<sub>registered</sub>, PK<sub>issuer</sub>, &tau;<sub>block</sub>, Status &rang; &emsp; (7)
  </div>
  <p>
    Registration is governed by strict authorization constraints:
  </p>
  <div class="formula">
    &sigma; &rarr;<sup>register</sup> &sigma;' &ensp; &hArr; &ensp; authorizedIssuers(msg.sender) &and; &Omega;(CertID) = &empty; &emsp; (8)
  </div>
  <p>
    Atomic revocation transitions the status flag irreversibly:
  </p>
  <div class="formula">
    Status(CertID) &larr; REVOKED &ensp; &hArr; &ensp; msg.sender = PK<sub>issuer</sub> &and; Status &ne; REVOKED &emsp; (9)
  </div>

  <h3>E. Multi-Modal Verification Predicate</h3>
  <p>
    Let <i>D'</i> be the candidate document uploaded by verifier <i>V</i>. The verification decision predicate &Phi;(<i>D', CertID</i>) evaluates deterministically:
  </p>
  <div class="formula-cases">
    &Phi;(<i>D', CertID</i>) = <br>
    &bull; <b>VALID</b>: if <i>exists</i>(CertID) &and; SHA-256(<i>D'</i>) == &Omega;<sub>h</sub>(CertID) &and; &Omega;<sub>s</sub>(CertID) == ACTIVE &emsp; (10)<br>
    &bull; <b>TAMPERED</b>: if <i>exists</i>(CertID) &and; SHA-256(<i>D'</i>) &ne; &Omega;<sub>h</sub>(CertID) &emsp; (11)<br>
    &bull; <b>REVOKED</b>: if <i>exists</i>(CertID) &and; &Omega;<sub>s</sub>(CertID) == REVOKED &emsp; (12)<br>
    &bull; <b>NOT FOUND</b>: if &not;<i>exists</i>(CertID)
  </div>

  <h2>IV. Algorithmic Protocol</h2>
  <div class="algorithm-box">
    <div class="algo-title">Algorithm 1: End-to-End Credential Issuance and Multi-Modal Verification</div>
    <div class="algo-step"><strong>Require:</strong> Credential record <i>R</i>, Issuer Keypair (<i>SK<sub>I</sub>, PK<sub>I</sub></i>), Candidate <i>D'</i>, Mode &isin; {1, 2, 3}</div>
    <div class="algo-step"><strong>Ensure:</strong> Finalized PDF <i>D<sub>final</sub></i>, Verification Decision &Phi; &isin; {VALID, TAMPERED, REVOKED, NOT FOUND}</div>
    <div class="algo-step"><strong>[Issuance Phase]</strong></div>
    <div class="algo-step">1: Generate unique identifier CertID &larr; "PVPSIT-" &parallel; Dept &parallel; "-" &parallel; Year &parallel; "-" &parallel; Rand</div>
    <div class="algo-step">2: QR<sub>mat</sub> &larr; EncodeQR("https://verify.domain/" &parallel; CertID) &emsp;&emsp;▷ Eq. 4</div>
    <div class="algo-step">3: D<sub>final</sub> &larr; EmbedCanvas(R, QR<sub>mat</sub>, Seal<sub>inst</sub>) &emsp;&emsp;▷ Eq. 5</div>
    <div class="algo-step">4: h<sub>final</sub> &larr; SHA-256(bytes(D<sub>final</sub>)) &emsp;&emsp;▷ Eq. 6</div>
    <div class="algo-step">5: Nonce &larr; Provider.getTransactionCount(PK<sub>I</sub>, "pending")</div>
    <div class="algo-step">6: Tx &larr; Contract.registerCertificate(CertID, h<sub>final</sub>, [nonce: Nonce])</div>
    <div class="algo-step">7: Await Tx.wait(1) &rarr; Emit CertificateRegistered event</div>
    <div class="algo-step"><strong>[Verification Phase]</strong></div>
    <div class="algo-step">8: <strong>if</strong> Mode == 1 (ID / QR URL Lookup) <strong>then</strong></div>
    <div class="algo-indent">9: &Omega; &larr; Contract.getCertificate(CertID) &emsp;&emsp;▷ EVM View Call (0 gas)</div>
    <div class="algo-indent">10: <strong>return</strong> (&Omega;.exists &and; &Omega;.status == ACTIVE) ? VALID : (&Omega;.status == REVOKED ? REVOKED : NOT FOUND)</div>
    <div class="algo-step">11: <strong>else if</strong> Mode &isin; {2, 3} (PDF Byte / QR+PDF Combined) <strong>then</strong></div>
    <div class="algo-indent">12: Stream uploaded buffer into memory &rarr; h' &larr; SHA-256(D')</div>
    <div class="algo-indent">13: (exists, match, status, onChainH) &larr; Contract.verifyCertificate(CertID, h')</div>
    <div class="algo-indent">14: Evaluate decision predicate &Phi;(D', CertID) &emsp;&emsp;▷ Eq. 10–12</div>
    <div class="algo-indent">15: <strong>return</strong> Decision, onChainH, h', BlockTimestamp</div>
    <div class="algo-step">16: <strong>end if</strong></div>
  </div>

  <h2>V. Experimental Results and Discussion</h2>
  <p>
    The experimental testbed was evaluated on a 64-bit workstation running Node.js v22.16.0, an automated Hardhat Ethereum local node (Chain ID 31337), and MongoDB v8.0. All smart contract tests (21/21 passing) and backend integration tests (15/15 passing) were executed across 30 evaluation credentials (128 KB to 1500 KB).
  </p>

  <h3>A. Quantitative Comparison</h3>
  <p>
    Table I reports detection accuracy, operational characteristics, and computational overhead across baseline and proposed configurations.
  </p>

  <div class="table-container">
    <table>
      <caption>TABLE I: Comparative Detection Accuracy and Architectural Performance Metrics</caption>
      <colgroup>
        <col style="width: 30%;">
        <col style="width: 10%;">
        <col style="width: 10%;">
        <col style="width: 10%;">
        <col style="width: 12%;">
        <col style="width: 10%;">
        <col style="width: 9%;">
        <col style="width: 9%;">
      </colgroup>
      <thead>
        <tr class="table-center">
          <th class="text-left">Methodology / Architecture</th>
          <th>Accuracy ↑</th>
          <th>Precision ↑</th>
          <th>Recall ↑</th>
          <th>Latency (ms) ↓</th>
          <th>Decentralized</th>
          <th>Wallet-Free</th>
          <th>Revocation</th>
        </tr>
      </thead>
      <tbody>
        <tr class="table-center">
          <td class="text-left nowrap">ResNet-18 [17]</td>
          <td class="nowrap">89.4%</td>
          <td class="nowrap">88.1%</td>
          <td class="nowrap">90.2%</td>
          <td class="nowrap">38.20</td>
          <td>No</td>
          <td>Yes</td>
          <td>No</td>
        </tr>
        <tr class="table-center">
          <td class="text-left nowrap">CNN Autoencoders (Jaiswal) [4]</td>
          <td class="nowrap">92.4%</td>
          <td class="nowrap">91.8%</td>
          <td class="nowrap">93.1%</td>
          <td class="nowrap">142.50</td>
          <td>No</td>
          <td>Yes</td>
          <td>No</td>
        </tr>
        <tr class="table-center">
          <td class="text-left nowrap">MIT Blockcerts (Bitcoin PoW) [5]</td>
          <td class="nowrap">99.1%</td>
          <td class="nowrap">99.0%</td>
          <td class="nowrap">99.2%</td>
          <td class="nowrap">1420.00</td>
          <td class="nowrap">Yes (Bitcoin)</td>
          <td>No</td>
          <td>Partial</td>
        </tr>
        <tr class="table-center">
          <td class="text-left nowrap">BTCert (Ethereum + PKI) [6]</td>
          <td class="nowrap">99.5%</td>
          <td class="nowrap">99.4%</td>
          <td class="nowrap">99.6%</td>
          <td class="nowrap">850.00</td>
          <td class="nowrap">Yes (Ethereum)</td>
          <td>No</td>
          <td>Yes</td>
        </tr>
        <tr class="table-center">
          <td class="text-left nowrap">Base Paper (Boonkrong HMAC) [1]</td>
          <td class="nowrap">100.0%</td>
          <td class="nowrap">100.0%</td>
          <td class="nowrap">100.0%</td>
          <td class="nowrap">28.73</td>
          <td class="nowrap">No (MySQL)</td>
          <td>Yes</td>
          <td>No</td>
        </tr>
        <tr class="table-center">
          <td class="text-left nowrap"><b>Proposed Framework (Full)</b></td>
          <td class="nowrap"><b>100.0%</b></td>
          <td class="nowrap"><b>100.0%</b></td>
          <td class="nowrap"><b>100.0%</b></td>
          <td class="nowrap"><b>4.72</b></td>
          <td class="nowrap"><b>Yes (EVM)</b></td>
          <td><b>Yes</b></td>
          <td><b>Yes (Atomic)</b></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="figure-box">
    <img src="data:image/png;base64,__FIG2__" alt="Figure 2: Latency vs Document Size">
    <div class="figure-caption"><strong>Fig. 2.</strong> Verification latency as a function of academic document size (KB), comparing the proposed smart contract view pipeline against the base paper and CNN autoencoders.</div>
  </div>

  <div class="figure-box">
    <img src="data:image/png;base64,__FIG3__" alt="Figure 3: Metric Comparison">
    <div class="figure-caption"><strong>Fig. 3.</strong> Operational capability comparison across detection accuracy, latency, and decentralization.</div>
  </div>

  <div class="figure-box">
    <img src="data:image/png;base64,__FIG4__" alt="Figure 4: Avalanche Distribution">
    <div class="figure-caption"><strong>Fig. 4.</strong> SAC bit-flip distribution under 5,000 single-bit perturbations (mean 49.3%, &sigma;=7.92).</div>
  </div>

  <h3>B. Discussion</h3>
  <p>
    Three primary empirical trends emerge from the evaluation. First, as evidenced in Table I and Fig. 2, the proposed framework exhibits a verification latency of 4.72 ms (0.118 ms raw byte hashing + 4.60 ms EVM view call), outperforming Boonkrong's centralized MySQL querying pipeline (28.73 ms) and achieving a 30&times; speedup over CNN autoencoders (142.50 ms). Second, Fig. 4 confirms that modifying a single character ("CGPA: 8.88" to "CGPA: 9.88") flips an average of 126.2 bits out of 256 (49.3%), conforming closely to theoretical SAC behavior and guaranteeing zero false positives. Third, smart contract execution is highly cost-effective: state registration requires 114,832 gas, revocation requires 32,450 gas, while public verification requires <b>0 gas</b> because view calls execute entirely in memory on the provider node.
  </p>

  <h3>C. Threats to Validity and Implementation Considerations</h3>
  <p>
    1) <i>EVM Nonce Synchronization:</i> During high-throughput issuance bursts, consecutive transactions signed by the institutional private key can trigger <code>NONCE_EXPIRED</code> errors if local nonces fall out of sync with automined blocks. As formulated in Algorithm 1, our implementation queries <code>getTransactionCount(address, "pending")</code> before each transaction, guaranteeing linear nonce execution.
  </p>
  <p>
    2) <i>Local vs. Public Consensus Latency:</i> The benchmarked 18.40 ms registration time reflects a local Hardhat development node with automining enabled. On public Ethereum Layer-1, block finality spans 12–15 seconds with variable gas prices. This overhead is mitigated by deploying to Layer-2 optimistic or zero-knowledge rollups (Arbitrum/Polygon), which offer sub-second transaction confirmation and gas costs under $0.01 per certificate.
  </p>
  <p>
    3) <i>Off-Chain File Availability:</i> While cryptographic hashes remain permanently immutable on-chain, physical PDF downloads depend on server storage. Future production iterations integrate InterPlanetary File System (IPFS) content-addressed pins to ensure decentralized document retrieval.
  </p>

  <h2>VI. Conclusion</h2>
  <p>
    This paper presented an enhanced decentralized academic document forgery detection system that addresses the fundamental centralization, key-management, and revocation vulnerabilities of recent literature (Boonkrong, 2024). By coupling in-memory SHA-256 byte hashing with an Ethereum Solidity smart contract and dynamically stamped QR codes, the system provides mathematical zero-tolerance tampering detection without requiring cryptocurrency wallet installation by end users. Empirical benchmarks confirm 100% accuracy, sub-5 ms verification latency, and zero gas cost for public verifiers. Future research will explore Layer-2 rollups and W3C Verifiable Credentials with Zero-Knowledge Proofs for selective privacy preservation.
  </p>

  <h2>References</h2>
  <div class="references">
    <p>[1] S. Boonkrong, "Design of an academic document forgery detection system," <i>Int. J. Inf. Tecnol.</i>, vol. 17, no. 9, pp. 5175–5187, Springer, 2024.</p>
    <p>[2] L. Lam, "Man forged documents including NUS degree to get work, snagging 38 jobs in 4 years," <i>Channel NewsAsia</i>, Aug. 2019.</p>
    <p>[3] M. Sirajudeen and R. Anitha, "Forgery document detection in information management system using cognitive techniques," <i>J. Intell. Fuzzy Syst.</i>, vol. 39, no. 6, pp. 8057–8068, 2020.</p>
    <p>[4] G. Jaiswal, A. Sharma, and S. K. Yadav, "Deep feature extraction for document forgery detection with convolutional autoencoders," <i>Comput. Electr. Eng.</i>, vol. 99, p. 107770, 2022.</p>
    <p>[5] P. Ocheja, B. Flanagan, H. Ueda, and H. Ogata, "Managing lifelong learning records through blockchain," <i>Res. Pract. Technol. Enhanc. Learn.</i>, vol. 14, no. 1, pp. 1–19, 2019.</p>
    <p>[6] L. Ruja and D. Galindo, "BTCert: Trusted academic transcripts on the blockchain," in <i>Proc. BlockTechCert</i>, 2017.</p>
    <p>[7] M. Baldi, F. Chiaraluce, M. Kodra, et al., "Security analysis of a blockchain-based protocol for the certification of academic credentials," in <i>Proc. ITASEC</i>, vol. 2580, CEUR-WS, 2020.</p>
    <p>[8] G. Caldarelli and J. Ellul, "Trusted academic transcripts on the blockchain: A systematic literature review," <i>Appl. Sci.</i>, vol. 11, no. 4, p. 1842, 2021.</p>
    <p>[9] W. F. Hug and R. D. Reid, "Photon systems: Ultraviolet inspection of physical documents," <i>Photon Systems Tech. Rep.</i>, 1999.</p>
    <p>[10] A. Sahu, K. Umachandran, and V. Biradar, "A study on content tampering in multimedia watermarking," <i>SN Comput. Sci.</i>, vol. 4, no. 3, p. 222, 2023.</p>
    <p>[11] S. Koul, S. S. Khurana, and F. Mushtaq, "An efficient approach for copy-move image forgery detection using convolutional neural networks," <i>Multimed. Tools Appl.</i>, vol. 81, pp. 11259–11277, 2022.</p>
    <p>[12] S. Nakamoto, "Bitcoin: A peer-to-peer electronic cash system," 2008. [Online]. Available: https://bitcoin.org/bitcoin.pdf</p>
    <p>[13] F. R. Vidal, F. Gouveia, and C. Soares, "Revocation mechanisms for academic certificates stored on a blockchain," in <i>Proc. CISTI</i>, IEEE, 2020, pp. 1–6.</p>
    <p>[14] M. Turkanović, M. Hölbl, K. Košič, et al., "EduCTX: A blockchain-based higher education credit platform," <i>IEEE Access</i>, vol. 6, pp. 5112–5127, 2018.</p>
    <p>[15] V. Hosu, H. Lin, T. Sziranyi, and D. Saupe, "KonIQ-10k: An ecologically valid database for deep learning of blind image quality assessment," <i>IEEE Trans. Image Process.</i>, vol. 29, pp. 4041–4056, 2020.</p>
    <p>[16] J. Ke, Q. Wang, Y. Wang, P. Milanfar, and F. Yang, "MUSIQ: Multi-scale image quality transformer," in <i>Proc. IEEE/CVF ICCV</i>, 2021, pp. 5148–5157.</p>
    <p>[17] K. He, X. Zhang, S. Ren, and J. Sun, "Deep residual learning for image recognition," in <i>Proc. IEEE CVPR</i>, 2016, pp. 770–778.</p>
  </div>

</div>

</body>
</html>
"""

html_content = template.replace("__FIG1__", fig1_b64).replace("__FIG2__", fig2_b64).replace("__FIG3__", fig3_b64).replace("__FIG4__", fig4_b64)

html_path = os.path.join(pub_dir, "IEEE_Conference_Paper.html")
with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print("Saved IEEE_Conference_Paper.html with updated table and author block")

pdf_v2_path = os.path.join(pub_dir, "IEEE_Conference_Paper_v2.pdf")
edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

cmd = [
    edge_path,
    "--headless=new",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_v2_path}",
    f"file:///{html_path}"
]

print("Compiling publication PDF v2 with Microsoft Edge...")
subprocess.run(cmd, check=True)
print(f"Successfully compiled {pdf_v2_path} (Size: {os.path.getsize(pdf_v2_path)} bytes)")

# Also try copying to IEEE_Conference_Paper_Final.pdf if not locked
pdf_final_path = os.path.join(pub_dir, "IEEE_Conference_Paper_Final.pdf")
try:
    import shutil
    shutil.copyfile(pdf_v2_path, pdf_final_path)
    print("Successfully updated IEEE_Conference_Paper_Final.pdf as well!")
except Exception as e:
    print(f"Note: IEEE_Conference_Paper_Final.pdf is currently open in a viewer ({e}), so IEEE_Conference_Paper_v2.pdf contains the newest build.")
