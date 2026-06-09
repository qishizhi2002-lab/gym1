const { hashPassword } = require('../src/common/password');

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm.cmd run hash-password -- <password>');
  process.exit(1);
}

console.log(hashPassword(password));
