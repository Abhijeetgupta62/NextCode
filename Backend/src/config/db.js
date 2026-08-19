const mongoose = require('mongoose');

// mandatory
const dns = require("dns");
dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
])


async function main() {
    await mongoose.connect(process.env.DB_CONNECT_STRING);
}
 

module.exports = main;