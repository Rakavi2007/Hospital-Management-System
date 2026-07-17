const dnsModule = require('dns');
const dns = dnsModule.promises;
const mongoose = require('mongoose');

// Fallback to public DNS servers if Node detects localhost/loopback as the only DNS server (common issue on Windows)
const currentServers = dnsModule.getServers();
if (currentServers.length === 1 && (currentServers[0] === '127.0.0.1' || currentServers[0] === '::1')) {
  try {
    dnsModule.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
  } catch (err) {
    console.warn('Could not set fallback DNS servers:', err.message);
  }
}

const DEFAULT_LOCAL = 'mongodb://127.0.0.1:27017/hospital_management';

async function checkSrv(host) {
  try {
    await dns.resolveSrv(`_mongodb._tcp.${host}`);
    return true;
  } catch (err) {
    throw err;
  }
}

const connectDB = async (retries = 3, backoff = 1000) => {
  const uri = process.env.MONGO_URI || DEFAULT_LOCAL;

  try {
    if (uri.startsWith('mongodb+srv://')) {
      const afterScheme = uri.substring('mongodb+srv://'.length);
      const hostPart = afterScheme.includes('@') ? afterScheme.split('@').pop() : afterScheme.split('/')[0];
      const host = hostPart.split('/')[0];
      try {
        await checkSrv(host);
      } catch (err) {
        console.error(`DNS SRV lookup failed for _mongodb._tcp.${host}: ${err.code || err.message}`);
        console.error('Common causes: VPN/firewall/DNS blocking SRV lookups, or your IP not whitelisted in Atlas.');
        console.error('Quick checks: run `nslookup -type=SRV _mongodb._tcp.' + host + '` or try from another network.');
        throw err;
      }
    }

    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000
    };

    let lastError;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const conn = await mongoose.connect(uri, options);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
      } catch (err) {
        lastError = err;
        console.error(`MongoDB connection attempt ${attempt} failed: ${err.message}`);
        if (attempt < retries) {
          await new Promise(r => setTimeout(r, backoffcd `` * attempt));
          console.log('Retrying connection...');
        }
      }
    }

    throw lastError;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.error('Suggested actions:');
    console.error('- Verify `MONGO_URI` in backend/.env includes a database name (e.g. /hospital_management) and proper credentials.');
    console.error('- In Atlas: add your current IP under Network Access or allow 0.0.0.0/0 for development.');
    console.error('- Check DNS: SRV lookups may be blocked by your network (VPN/firewall/DNS).');
    console.error('- As a temporary fallback, use a direct connection string (mongodb://host:port/dbname) on networks that block SRV.');
    // Do not exit the process here; allow caller to decide how to handle failure.
    throw error;
  }
};

module.exports = connectDB;
