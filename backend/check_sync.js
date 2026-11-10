const mongoose = require('mongoose');
const Certificate = require('./models/Certificate');
const blockchainService = require('./services/blockchainService');
require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const certs = await Certificate.find({});
  console.log('Certificates in MongoDB:', certs.length);
  for (const c of certs) {
    try {
      const onChain = await blockchainService.getCertificateFromChain(c.certificateId);
      console.log(c.certificateId + ' -> onChain exists: ' + (onChain ? onChain.exists : false) + ' status: ' + (onChain ? onChain.statusString : 'NONE'));
    } catch (err) {
      console.log(c.certificateId + ' -> Error: ' + err.message);
    }
  }
  process.exit(0);
}
check();
