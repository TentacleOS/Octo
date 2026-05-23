#!/bin/bash

# Validation script to test tentacleOS setup
echo "Validating tentacleOS setup..."

# Check Node.js
node --version >/dev/null 2>&1 || { echo "ERROR: Node.js not found"; exit 1; }

# Check npm
npm --version >/dev/null 2>&1 || { echo "ERROR: npm not found"; exit 1; }

# Check if package.json exists
if [ ! -f package.json ]; then
  echo "ERROR: package.json not found"
  exit 1
fi

# Check if .env exists
if [ ! -f .env ]; then
  echo "ERROR: .env file not found"
  exit 1
fi

# Check wallets directory
if [ ! -d "wallets" ]; then
  echo "ERROR: wallets directory not found"
  exit 1
fi

# Check if UI is installed
if [ ! -d "tentacle-ui" ]; then
  echo "WARNING: UI not installed (optional)"
fi

# Check configuration
if [ ! -f "config/config.json" ]; then
  echo "ERROR: config.json not found"
  exit 1
fi

# Run a quick test
echo "Running test task..."
node dist/test.js >/dev/null 2>&1 || { echo "Test failed"; exit 1; }

echo "Validation passed!"
echo "tentacleOS is ready to use."
echo ""
echo "Next steps:"
echo "1. Start tentacleOS: npm start"
echo "2. Access dashboard: http://localhost:3000"
echo "3. Run commands: octo status, octo chain, etc."