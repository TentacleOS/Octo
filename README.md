# tentacleOS - Blockchain AI Operating System

**tentacleOS** is a comprehensive blockchain AI operating system that combines AI agents, blockchain integration, and task automation in one powerful platform.

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/tentacleos/Octo.svg?style=social)](https://github.com/tentacleos/Octo)
[![GitHub forks](https://img.shields.io/github/forks/tentacleos/Octo.svg?style=social)](https://github.com/tentacleos/Octo)

## Quick Start

### Option 1: One-Command Setup (Recommended)

```bash
# Clone the repository
git clone https://github.com/tentacleos/Octo.git
cd Octo

# Run the setup command
npm start setup  # or: node dist/index.js setup
# OR after global install: octo setup

# Follow the prompts to configure your system
# tentacleOS will:
# - Install all dependencies
# - Configure your environment
# - Generate agent wallets
# - Install the Ink React UI
# - Start the daemon

# Access your dashboard
open http://localhost:3000
```

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your Alchemy API key

# 3. Generate wallets
npm run generate-wallets

# 4. Install UI (optional)
npm run install-ui

# 5. Start tentacleOS
npm start
```

## Features

### Single-Command Setup
- Automatically detects your operating system
- Installs all system dependencies (Node, Python, build tools)
- Configures environment variables from template
- Generates secure agent wallets for multiple blockchains
- Installs the beautiful Ink React UI
- Starts the tentacleOS daemon

### Agent Wallets
tentacleOS generates separate wallets for each agent, stored in `wallets/` directory:
- `wallets/ethereum/` - Ethereum wallets (JSON format)
- `wallets/solana/` - Solana wallets
- `wallets/cosmos/` - Cosmos wallets

Each wallet includes:
- Address
- Private key
- Public key
- Mnemonic (for first wallet)

### Ink React UI
The included UI provides:
- Real-time system monitoring
- Agent control panel
- Blockchain transaction tracking
- Task queue visualization
- System logs
- Configuration interface

## Configuration

### Environment Variables

Edit `.env` to configure your tentacleOS instance:

```env
# Blockchain
ALCHEMY_API_KEY=your_alchemy_key_here
BLOCKCHAIN_DEFAULT_CHAIN=ethereum
BLOCKCHAIN_CHAINS=ethereum,bsc,solana,polygon-pos

# Agents
AGENT_COUNT=4
SWARM_ENABLED=true

# UI
UI_THEME=dark
STARTUP_ANIMATION=true
```

### JSON Configuration

Advanced configuration can be placed in `config/config.json`.

## Usage

### CLI Commands

```bash
# Setup (first time)
octo setup

# Start tentacleOS
octo start

# Stop tentacleOS
octo stop

# Show status
octo status

# Access dashboard
octo dashboard

# Blockchain operations
octo chain ethereum        # Switch chain
octo balance 0x123...abc   # Get balance
octo tx 0x123...abc        # Get transactions
octo scan 0x123...abc      # Scan address
```

## Directory Structure

```
tentacleOS/
├── wallets/              # Generated agent wallets
│   ├── ethereum/        # Ethereum wallets
│   ├── solana/          # Solana wallets
│   └── cosmos/          # Cosmos wallets
├── config/              # Configuration files
├── logs/                # System logs
├── tmp/                # Temporary files
├── tentacle-ui/        # Ink React UI (auto-generated)
├── dist/               # Compiled JavaScript
├── src/               # Source code
├── setup/             # Setup scripts
├── .env               # Environment variables
├── package.json       # Dependencies
└── README.md          # This file
```

## Security

### Wallet Security
- Wallets are generated locally and never transmitted
- Private keys are stored encrypted (in future versions)
- Access controlled by tentacleOS daemon

### Daemon Security
- Runs as a non-root user
- Configurable firewall rules
- Secure RPC endpoints

## Troubleshooting

### Setup Fails
1. Check that you have admin privileges
2. Ensure internet connection is working
3. Verify Alchemy API key is valid
4. Check logs: `octo logs`

### Wallets Not Generated
- Ensure you have sufficient disk space
- Check permissions on `wallets/` directory
- Verify that the setup script completed successfully

### UI Not Loading
1. Check if UI server is running: `octo status`
2. Verify port 3000 is not blocked
3. Clear browser cache

## Support

- **Documentation**: https://github.com/tentacleos/Octo/
- **Twitter**: Follow @tentacleOS 

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

tentacleOS is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Disclaimer

This software is provided "as is" without warranty. Use at your own risk. Always keep backups of your private keys.
