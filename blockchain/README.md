# Hardhat Blockchain Layer for Academic Document Verification

This module contains the Solidity smart contract, deployment scripts, and unit tests.

## Smart Contract: `CertificateRegistry.sol`
- Language: Solidity `^0.8.20`
- Deployed Contract Address: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- Network: Localhost (Chain ID: `31337`, Port: `8545`)

## Commands

### 1. Compile Contracts
```bash
npx hardhat compile
```

### 2. Run Smart Contract Tests
```bash
npx hardhat test
```

### 3. Start Local Ethereum Node
```bash
npx hardhat node
```

### 4. Deploy Contract to Local Node
```bash
npx hardhat run scripts/deploy.js --network localhost
```
