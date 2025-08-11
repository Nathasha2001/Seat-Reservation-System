const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Seat Reservation System...\n');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  reset: '\x1b[0m'
};

function log(message, color = 'blue') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, description) {
  try {
    log(`📦 ${description}...`, 'yellow');
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed`, 'green');
  } catch (error) {
    log(`❌ Failed to ${description.toLowerCase()}`, 'red');
    console.error(error.message);
    process.exit(1);
  }
}

// Check if Node.js is installed
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
  log(`✅ Node.js version: ${nodeVersion}`, 'green');
} catch (error) {
  log('❌ Node.js is not installed. Please install Node.js v16 or higher.', 'red');
  process.exit(1);
}

// Install backend dependencies
if (fs.existsSync(path.join(__dirname, 'backend', 'package.json'))) {
  runCommand('cd backend && npm install', 'Installing backend dependencies');
} else {
  log('❌ Backend package.json not found', 'red');
  process.exit(1);
}

// Install frontend dependencies
if (fs.existsSync(path.join(__dirname, 'frontend', 'package.json'))) {
  runCommand('cd frontend && npm install', 'Installing frontend dependencies');
} else {
  log('❌ Frontend package.json not found', 'red');
  process.exit(1);
}

// Check if MongoDB is running (optional check)
try {
  execSync('mongosh --eval "db.runCommand(\'ping\')"', { stdio: 'ignore' });
  log('✅ MongoDB is running', 'green');
} catch (error) {
  log('⚠️  MongoDB might not be running. Please ensure MongoDB is started.', 'yellow');
  log('   You can start MongoDB with: mongod', 'yellow');
}

log('\n🎉 Setup completed successfully!', 'green');
log('\n📋 Next steps:', 'blue');
log('1. Start MongoDB (if not already running)', 'yellow');
log('2. Seed the database: cd backend && node seedData.js', 'yellow');
log('3. Start the backend: cd backend && npm start', 'yellow');
log('4. Start the frontend: cd frontend && npm run dev', 'yellow');
log('5. Open http://localhost:3000 in your browser', 'yellow');
log('\n📖 For detailed instructions, see README.md', 'blue'); 