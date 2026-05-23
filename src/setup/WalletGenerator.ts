import { Logger } from '../core/utils/Logger';
import * as bip39 from 'bip39';
import * as hdkey from 'hdkey';
import * as secp256k1 from 'secp256k1';
import * as bech32 from 'bech32';
import * as fs from 'fs';
import * as path from 'path';

export class WalletGenerator {
  private logger: Logger;
  private walletsDir: string;

  constructor() {
    this.logger = new Logger('WalletGenerator');
    this.walletsDir = path.join(process.cwd(), 'wallets');
  }

  public async generate(count: number): Promise<void> {
    this.logger.info(`Generating ${count} agent wallets...`);

    try {
      // Create wallets directory if it doesn't exist
      this.ensureDirectoryExists(this.walletsDir);

      // Generate wallets for different chains
      await this.generateEthereumWallets(count);
      await this.generateSolanaWallets(count);
      await this.generateCosmosWallets(count);

      this.logger.info('Agent wallets generated successfully!');
      this.logger.info(`Wallets stored in ${this.walletsDir}`);

      // Create summary file
      this.createSummary(count);

    } catch (error) {
      this.logger.error('Wallet generation failed:', error);
      throw error;
    }
  }

  private ensureDirectoryExists(dir: string): void {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      this.logger.debug(`Created directory: ${dir}`);
    }

    // Ensure subdirectories exist
    const subDirs = ['ethereum', 'solana', 'cosmos'];
    for (const subDir of subDirs) {
      const fullPath = path.join(dir, subDir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    }
  }

  private async generateEthereumWallets(count: number): Promise<void> {
    const ethDir = path.join(this.walletsDir, 'ethereum');
    this.logger.debug(`Generating ${count} Ethereum wallets`);

    // Use a single mnemonic for all wallets (derivable)
    const mnemonic = bip39.generateMnemonic(256);
    const seed = bip39.mnemonicToSeedSync(mnemonic);
    const root = hdkey.fromMasterSeed(seed);

    for (let i = 0; i < count; i++) {
      try {
        const ethPath = `m/44'/60'/0'/0/${i}`;
        const ethNode = root.derive(ethPath);
        const privateKey = ethNode._privateKey.toString('hex');
        const publicKey = this.ethPrivateToPublic(privateKey);
        const address = this.ethPublicToAddress(publicKey);

        const wallet = {
          index: i,
          address: `0x${address.toString('hex')}`,
          privateKey: privateKey,
          publicKey: publicKey.toString('hex'),
          mnemonic: i === 0 ? mnemonic : undefined, // Only store mnemonic for first wallet
        };

        fs.writeFileSync(
          path.join(ethDir, `wallet-${i}.json`),
          JSON.stringify(wallet, null, 2)
        );

        this.logger.debug(`Generated Ethereum wallet ${i}: ${wallet.address}`);

      } catch (error) {
        this.logger.error(`Failed to generate Ethereum wallet ${i}:`, error);
        throw error;
      }
    }

    this.logger.info(`Generated ${count} Ethereum wallets`);
  }

  private async generateSolanaWallets(count: number): Promise<void> {
    const solanaDir = path.join(this.walletsDir, 'solana');
    this.logger.debug(`Generating ${count} Solana wallets`);

    for (let i = 0; i < count; i++) {
      try {
        // Generate Solana keypair
        const keyPair = secp256k1.generateKeyPair();
        const privateKey = keyPair.privateKey.toString('hex');
        const publicKey = keyPair.publicKey.toString('hex');

        // Convert to Solana base58 address (placeholder - would use solana-web3.js in production)
        const address = this.solanaPublicKeyToAddress(publicKey);

        const wallet = {
          index: i,
          address: address,
          privateKey: privateKey,
          publicKey: publicKey,
        };

        fs.writeFileSync(
          path.join(solanaDir, `wallet-${i}.json`),
          JSON.stringify(wallet, null, 2)
        );

        this.logger.debug(`Generated Solana wallet ${i}: ${address}`);

      } catch (error) {
        this.logger.error(`Failed to generate Solana wallet ${i}:`, error);
        throw error;
      }
    }

    this.logger.info(`Generated ${count} Solana wallets`);
  }

  private async generateCosmosWallets(count: number): Promise<void> {
    const cosmosDir = path.join(this.walletsDir, 'cosmos');
    this.logger.debug(`Generating ${count} Cosmos wallets`);

    for (let i = 0; i < count; i++) {
      try {
        // Generate Cosmos keypair (using secp256k1)
        const keyPair = secp256k1.generateKeyPair();
        const privateKey = keyPair.privateKey.toString('hex');
        const publicKey = keyPair.publicKey.toString('hex');

        // Cosmos address format (bech32)
        const cosmosAddress = this.cosmosPublicKeyToAddress(publicKey);

        const wallet = {
          index: i,
          address: cosmosAddress,
          privateKey: privateKey,
          publicKey: publicKey,
        };

        fs.writeFileSync(
          path.join(cosmosDir, `wallet-${i}.json`),
          JSON.stringify(wallet, null, 2)
        );

        this.logger.debug(`Generated Cosmos wallet ${i}: ${cosmosAddress}`);

      } catch (error) {
        this.logger.error(`Failed to generate Cosmos wallet ${i}:`, error);
        throw error;
      }
    }

    this.logger.info(`Generated ${count} Cosmos wallets`);
  }

  private ethPrivateToPublic(privateKeyHex: string): Buffer {
    const privateKey = Buffer.from(privateKeyHex, 'hex');
    const publicKey = secp256k1.publicKeyCreate(privateKey, false);
    return publicKey;
  }

  private ethPublicToAddress(publicKey: Buffer): Buffer {
    const keccak = require('keccak');
    const hash = keccak('keccak256').update(publicKey).digest();
    return hash.slice(12); // Ethereum address is last 20 bytes
  }

  private solanaPublicKeyToAddress(publicKeyHex: string): string {
    // Placeholder implementation - in production, use @solana/web3.js
    // This is a simplified version that just returns a hex string
    return publicKeyHex.substring(0, 44);
  }

  private cosmosPublicKeyToAddress(publicKeyHex: string): string {
    const publicKey = Buffer.from(publicKeyHex, 'hex');
    const keccak = require('keccak');
    const hash = keccak('keccak256').update(publicKey).digest();

    // Cosmos bech32 address format: cosmos1 + hash
    const hrpgraded = bech32.toWords(Buffer.from(hash));
    return 'cosmos1' + bech32.encode(hrpgraded);
  }

  private createSummary(count: number): void {
    const summary = {
      generatedAt: new Date().toISOString(),
      totalWallets: count,
      chains: ['ethereum', 'solana', 'cosmos'],
      location: this.walletsDir,
    };

    fs.writeFileSync(
      path.join(this.walletsDir, 'summary.json'),
      JSON.stringify(summary, null, 2)
    );

    this.logger.info('Wallet summary created');
  }
}