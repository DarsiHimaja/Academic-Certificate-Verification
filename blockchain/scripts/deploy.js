const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment of CertificateRegistry...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contract with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const CertificateRegistry = await hre.ethers.getContractFactory("CertificateRegistry");
  const registry = await CertificateRegistry.deploy();
  await registry.waitForDeployment();

  const contractAddress = await registry.getAddress();
  console.log(">>> CertificateRegistry successfully deployed to:", contractAddress);

  // Extract artifact ABI
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json"
  );

  let abi = [];
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    abi = artifact.abi;
  }

  const deploymentData = {
    contractAddress: contractAddress,
    deployerAddress: deployer.address,
    network: hre.network.name,
    chainId: hre.network.config.chainId || 31337,
    deployedAt: new Date().toISOString(),
    abi: abi,
  };

  // 1. Save in blockchain dir
  const blockchainOutputPath = path.join(__dirname, "../deployedAddress.json");
  fs.writeFileSync(blockchainOutputPath, JSON.stringify(deploymentData, null, 2));
  console.log("Deployment info saved to:", blockchainOutputPath);

  // 2. Ensure backend/config directory exists and save deployment info there
  const backendConfigDir = path.join(__dirname, "../../backend/config");
  if (!fs.existsSync(backendConfigDir)) {
    fs.mkdirSync(backendConfigDir, { recursive: true });
  }

  const backendOutputPath = path.join(backendConfigDir, "contractConfig.json");
  fs.writeFileSync(backendOutputPath, JSON.stringify(deploymentData, null, 2));
  console.log("Deployment info exported to backend:", backendOutputPath);

  // 3. Update backend/.env file if it exists, or create it
  const backendEnvPath = path.join(__dirname, "../../backend/.env");
  let envContent = "";
  if (fs.existsSync(backendEnvPath)) {
    envContent = fs.readFileSync(backendEnvPath, "utf8");
    if (envContent.includes("CONTRACT_ADDRESS=")) {
      envContent = envContent.replace(
        /CONTRACT_ADDRESS=.*/,
        `CONTRACT_ADDRESS=${contractAddress}`
      );
    } else {
      envContent += `\nCONTRACT_ADDRESS=${contractAddress}\n`;
    }
  } else {
    // If not existing yet, create initial .env with default local Hardhat key
    envContent = `PORT=5000\nMONGODB_URI=mongodb://127.0.0.1:27017/academic_verification\nJWT_SECRET=super_secret_jwt_key_2026_academic_verification\nFRONTEND_URL=http://localhost:5173\nBLOCKCHAIN_RPC_URL=http://127.0.0.1:8545\nBLOCKCHAIN_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80\nCONTRACT_ADDRESS=${contractAddress}\n`;
  }
  fs.writeFileSync(backendEnvPath, envContent);
  console.log("Updated backend/.env with CONTRACT_ADDRESS:", contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
