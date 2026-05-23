#!/bin/bash

# Start tentacleOS
echo "Starting tentacleOS..."
npm start

# Wait for startup
sleep 5

# Check status
echo "Checking status..."
node dist/index.js status

# Test blockchain connection
echo "Testing blockchain connection..."
node dist/index.js exec "test blockchain"

# Open dashboard (if available)
if [ -d "tentacle-ui" ]; then
  echo "Opening dashboard at http://localhost:3000"
  open http://localhost:3000
fi

echo "tentacleOS is running!"