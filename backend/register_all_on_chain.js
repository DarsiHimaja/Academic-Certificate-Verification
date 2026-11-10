require('dotenv').config();
const mongoose = require('mongoose');
const Certificate = require('./models/Certificate');
const blockchainService = require('./services/blockchainService');

async function syncAll() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB. Syncing certificates to blockchain...');
  
  const certs = await Certificate.find({});
  for (const c of certs) {
    try {
      const onChain = await blockchainService.getCertificateFromChain(c.certificateId);
      if (!onChain || !onChain.exists) {
        console.log(`Registering ${c.certificateId} on-chain with hash ${c.documentHash}...`);
        const result = await blockchainService.registerCertificateOnChain(c.certificateId, c.documentHash);
        console.log(`✓ ${c.certificateId} registered! Tx: ${result.transactionHash}`);
        
        // Update MongoDB with the new transaction hash and contract address
        c.blockchainTransactionHash = result.transactionHash;
        c.contractAddress = result.contractAddress;
        c.issuerBlockchainAddress = result.issuerAddress;
        await c.save();
      } else {
        console.log(`= ${c.certificateId} is already on-chain (status: ${onChain.statusString}).`);
      }
    } catch (err) {
      console.error(`✗ Error syncing ${c.certificateId}:`, err.message);
    }
  }
  
  console.log('Sync complete!');
  process.exit(0);
}

syncAll().catch(err => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});
