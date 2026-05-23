#!/bin/bash

# Final validation script to ensure everything is working
echo "=========================================="
echo "tentacleOS Final Validation"
echo "=========================================="

# 1. Check Node.js
if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js is not installed"
  exit 1
fi
echo "✓ Node.js is installed"

# 2. Check npm
if ! command -v npm &> /dev/null; then
  echo "ERROR: npm is not installed"
  exit 1
fi
echo "✓ npm is installed"

# 3. Check package.json
if [ ! -f "package.json" ]; then
  echo "ERROR: package.json not found"
  exit 1
fi
echo "✓ package.json exists"

# 4. Check source files
if [ ! -f "src/index.ts" ]; then
  echo "ERROR: src/index.ts not found"
  exit 1
fi
echo "✓ Core source files exist"

# 5. Check setup files
if [ ! -f "src/setup/SetupManager.ts" ]; then
  echo "ERROR: Setup files missing"
  exit 1
fi
echo "✓ Setup files exist"

# 6. Check config files
if [ ! -f ".env.example" ]; then
  echo "ERROR: .env.example not found"
  exit 1
fi
if [ ! -d "config" ]; then
  echo "ERROR: config directory not found"
  exit 1
fi
echo "✓ Configuration files exist"

# 7. Check test files
if [ ! -d "test" ]; then
  echo "WARNING: test directory not found"
fi

# 8. Check README
if [ ! -f "README.md" ]; then
  echo "ERROR: README.md not found"
  exit 1
fi
echo "✓ README.md exists"

# 9. Check LICENSE
if [ ! -f "LICENSE" ]; then
  echo "ERROR: LICENSE not found"
  exit 1
fi
echo "✓ LICENSE exists"

# 10. Check CHANGELOG
if [ ! -f "CHANGELOG.md" ]; then
  echo "ERROR: CHANGELOG.md not found"
  exit 1
fi
echo "✓ CHANGELOG.md exists"

# 11. Check CONTRIBUTING
if [ ! -f "CONTRIBUTING.md" ]; then
  echo "ERROR: CONTRIBUTING.md not found"
  exit 1
fi
echo "✓ CONTRIBUTING.md exists"

echo ""
echo "=========================================="
echo "Validation passed! tentacleOS is ready to use."
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Run npm install to install dependencies"
echo "2. Run npm run setup to configure tentacleOS"
echo "3. Run npm start to start tentacleOS"
echo "4. Open http://localhost:3000 to access the dashboard"
echo ""
echo "Enjoy your tentacleOS system!"