const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

class BlockchainService {
  constructor() {
    this.rpcUrl = process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545";
    this.privateKey = process.env.BLOCKCHAIN_PRIVATE_KEY;
    this.contractAddress = process.env.CONTRACT_ADDRESS;
    this.provider = null;
    this.wallet = null;
    this.contract = null;
    this.abi = null;

    this.init();
  }

  /**
   * Initialize provider, wallet, and load contract ABI
   */
  init() {
    try {
      this.provider = new ethers.JsonRpcProvider(this.rpcUrl);

      if (this.privateKey) {
        this.wallet = new ethers.Wallet(this.privateKey, this.provider);
      }

      this.loadContractConfig();
    } catch (err) {
      console.error("Error initializing BlockchainService:", err.message);
    }
  }

  /**
   * Load ABI and address from config or artifacts
   */
  loadContractConfig() {
    // 1. Try backend/config/contractConfig.json
    const configPath = path.join(__dirname, "../config/contractConfig.json");
    if (fs.existsSync(configPath)) {
      try {
        const configData = JSON.parse(fs.readFileSync(configPath, "utf8"));
        if (!this.contractAddress && configData.contractAddress) {
          this.contractAddress = configData.contractAddress;
        }
        if (configData.abi && configData.abi.length > 0) {
          this.abi = configData.abi;
        }
      } catch (e) {
        console.warn("Could not parse contractConfig.json:", e.message);
      }
    }

    // 2. Fallback to blockchain/artifacts if abi not loaded
    if (!this.abi) {
      const artifactPath = path.join(
        __dirname,
        "../../blockchain/artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json"
      );
      if (fs.existsSync(artifactPath)) {
        try {
          const artifactData = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
          this.abi = artifactData.abi;
        } catch (e) {
          console.warn("Could not parse artifact file:", e.message);
        }
      }
    }

    // 3. Fallback inline ABI if files not generated yet
    if (!this.abi) {
      this.abi = [
        "function registerCertificate(string _certificateId, string _documentHash) external",
        "function getCertificate(string _certificateId) external view returns (string certificateId, string documentHash, address issuer, uint256 timestamp, uint8 status)",
        "function certificateExists(string _certificateId) external view returns (bool)",
        "function verifyCertificate(string _certificateId, string _documentHash) external view returns (bool exists, bool isHashMatch, uint8 status, string onChainHash, address issuer, uint256 timestamp)",
        "function revokeCertificate(string _certificateId) external",
        "function getTotalCertificates() external view returns (uint256)",
        "function owner() external view returns (address)",
        "function authorizedIssuers(address) external view returns (bool)",
        "event CertificateRegistered(string indexed certificateIdIndex, string certificateId, string documentHash, address indexed issuer, uint256 timestamp)",
        "event CertificateRevoked(string indexed certificateIdIndex, string certificateId, address indexed issuer, uint256 timestamp)"
      ];
    }
  }

  /**
   * Get contract instance (connected to wallet if withSigner=true)
   */
  async getContract(withSigner = false) {
    // Reload config if address is missing
    if (!this.contractAddress) {
      this.loadContractConfig();
    }

    if (!this.contractAddress) {
      throw new Error(
        "Smart contract address not configured. Please deploy the smart contract first."
      );
    }

    // Verify blockchain connection
    try {
      await this.provider.getBlockNumber();
    } catch (err) {
      throw new Error(
        "Blockchain service unavailable. Certificate registration cannot continue."
      );
    }

    if (withSigner) {
      if (!this.wallet) {
        throw new Error("Blockchain wallet not configured on backend");
      }
      return new ethers.Contract(this.contractAddress, this.abi, this.wallet);
    } else {
      return new ethers.Contract(this.contractAddress, this.abi, this.provider);
    }
  }

  /**
   * Register a new certificate on the blockchain
   * Performs an actual blockchain transaction.
   */
  async registerCertificateOnChain(certificateId, documentHash) {
    const contract = await this.getContract(true);

    try {
      console.log(`[Blockchain] Registering certificate ${certificateId} with hash ${documentHash}...`);
      const nonce = await this.provider.getTransactionCount(this.wallet.address, "pending");
      const tx = await contract.registerCertificate(certificateId, documentHash, { nonce });
      console.log(`[Blockchain] Tx broadcasted: ${tx.hash}. Waiting for confirmation...`);

      const receipt = await tx.wait(1);
      console.log(`[Blockchain] Confirmed in block ${receipt.blockNumber}`);

      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        contractAddress: this.contractAddress,
        issuerAddress: this.wallet.address,
      };
    } catch (err) {
      console.error("[Blockchain] Registration error:", err);
      // Clean up Hardhat error message
      let message = err.message || "Failed to execute transaction on blockchain";
      if (err.reason) message = err.reason;
      if (err.info && err.info.error && err.info.error.message) {
        message = err.info.error.message;
      }
      throw new Error(`Blockchain registration failed: ${message}`);
    }
  }

  /**
   * Revoke an existing certificate on the blockchain
   * Performs an actual blockchain transaction.
   */
  async revokeCertificateOnChain(certificateId) {
    const contract = await this.getContract(true);

    try {
      console.log(`[Blockchain] Revoking certificate ${certificateId}...`);
      const nonce = await this.provider.getTransactionCount(this.wallet.address, "pending");
      const tx = await contract.revokeCertificate(certificateId, { nonce });
      console.log(`[Blockchain] Revocation Tx broadcasted: ${tx.hash}. Waiting for confirmation...`);

      const receipt = await tx.wait(1);
      console.log(`[Blockchain] Revocation confirmed in block ${receipt.blockNumber}`);

      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (err) {
      console.error("[Blockchain] Revocation error:", err);
      let message = err.message || "Failed to execute revocation on blockchain";
      if (err.reason) message = err.reason;
      throw new Error(`Blockchain revocation failed: ${message}`);
    }
  }

  /**
   * Read certificate record from the blockchain
   */
  async getCertificateFromChain(certificateId) {
    const contract = await this.getContract(false);

    try {
      const exists = await contract.certificateExists(certificateId);
      if (!exists) {
        return { exists: false };
      }

      const cert = await contract.getCertificate(certificateId);
      const statusNum = Number(cert[4]);
      const statusString = statusNum === 0 ? "ACTIVE" : "REVOKED";

      return {
        exists: true,
        certificateId: cert[0],
        documentHash: cert[1],
        issuer: cert[2],
        timestamp: Number(cert[3]),
        status: statusNum,
        statusString: statusString,
      };
    } catch (err) {
      console.error("[Blockchain] Get certificate error:", err);
      throw new Error(`Failed to query blockchain: ${err.message}`);
    }
  }

  /**
   * Verify certificate on-chain with given document hash
   */
  async verifyCertificateOnChain(certificateId, documentHash) {
    const contract = await this.getContract(false);

    try {
      const result = await contract.verifyCertificate(certificateId, documentHash);
      const exists = Boolean(result[0]);
      const isHashMatch = Boolean(result[1]);
      const statusNum = Number(result[2]);
      const statusString = statusNum === 0 ? "ACTIVE" : "REVOKED";
      const onChainHash = result[3];
      const issuer = result[4];
      const timestamp = Number(result[5]);

      return {
        exists,
        isHashMatch,
        status: statusNum,
        statusString,
        onChainHash,
        issuer,
        timestamp,
        contractAddress: this.contractAddress,
      };
    } catch (err) {
      console.error("[Blockchain] Verify certificate error:", err);
      throw new Error(`Blockchain verification failed: ${err.message}`);
    }
  }

  /**
   * Check connection to blockchain node
   */
  async checkConnection() {
    try {
      const blockNumber = await this.provider.getBlockNumber();
      const network = await this.provider.getNetwork();
      let issuerAddress = null;
      let balance = null;

      if (this.wallet) {
        issuerAddress = this.wallet.address;
        const bal = await this.provider.getBalance(issuerAddress);
        balance = ethers.formatEther(bal);
      }

      return {
        connected: true,
        blockNumber,
        chainId: Number(network.chainId),
        contractAddress: this.contractAddress,
        issuerAddress,
        issuerBalance: balance,
      };
    } catch (err) {
      return {
        connected: false,
        error: err.message,
      };
    }
  }
}

// Export singleton instance
module.exports = new BlockchainService();
