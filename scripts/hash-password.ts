import bcrypt from 'bcryptjs'

const password = process.argv[2]

if (!password) {
  console.error('Usage: npm run hash-password <password>')
  console.error('Example: npm run hash-password mypassword123')
  process.exit(1)
}

const saltRounds = 10
const hash = bcrypt.hashSync(password, saltRounds)

console.log('Password hash generated successfully:')
console.log(hash)
console.log('\nAdd this to your .env.local file as AUTH_PASSWORD_HASH')
