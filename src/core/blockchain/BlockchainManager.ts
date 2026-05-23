import { AlchemyChain } from './AlchemyChainRegistry';
import { EthereumClient } from './clients/EthereumClient';
import { SolanaClient } from './clients/SolanaClient';
import { CosmosClient } from './clients/CosmosClient';
import { Logger } from '../utils/Logger';

export class BlockchainManager {
  private config: any;
  private logger: Logger;
  private clients: Map<string, any> = new Map();
  private currentChain: AlchemyChain | null = null;
  private isConnected: boolean = false;

  constructor(config: any) {
    this.config = config;
    this.logger = new Logger('BlockchainManager');
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Blockchain Manager...');

    // Initialize chain registry
    if (this.config.blockchain.alchemyApiKey) {
      AlchemyChainRegistry.initialize(this.config.blockchain.alchemyApiKey);
    }

    // Connect to default chain if specified
    if (this.config.blockchain.defaultChain) {
      await this.connectToChain(this.config.blockchain.defaultChain);
    }

    this.logger.info('Blockchain Manager initialized');
  }

  public async connectToChain(chainId: string): Promise<void> {
    const chain = AlchemyChainRegistry.getChain(chainId);
    if (!chain) {
      throw new Error(`Chain not found: ${chainId}`);
    }

    this.logger.info(`Connecting to chain: ${chain.name} (${chain.id})`);

    try {
      // Create appropriate client
      if (chain.isEVM) {
        this.clients.set(chainId, new EthereumClient(chain));
      } else if (chain.isSolana) {
        this.clients.set(chainId, new SolanaClient(chain));
      } else if (chain.isCosmos) {
        this.clients.set(chainId, new CosmosClient(chain));
      } else {
        throw new Error(`Unsupported chain type: ${chainId}`);
      }

      // Connect
      await this.clients.get(chainId)?.connect();

      this.currentChain = chain;
      this.isConnected = true;

      this.logger.info(`Connected to ${chain.name} successfully`);

    } catch (error) {
      this.logger.error(`Failed to connect to ${chain.name}:`, error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    this.logger.info('Disconnecting from blockchain...');

    if (this.currentChain && this.clients.has(this.currentChain.id)) {
      await this.clients.get(this.currentChain.id)?.disconnect();
      this.clients.delete(this.currentChain.id);
    }

    this.currentChain = null;
    this.isConnected = false;

    this.logger.info('Disconnected from blockchain');
  }

  // Ethereum-specific methods
  public async getBalance(address: string): Promise<string> {
    if (!this.currentChain?.isEVM) {
      throw new Error('Not connected to an EVM chain');
    }

    return await this.clients.get(this.currentChain.id)?.getBalance(address);
  }

  public async getContract(contractAddress: string): Promise<any> {
    if (!this.currentChain?.isEVM) {
      throw new Error('Not connected to an EVM chain');
    }

    return await this.clients.get(this.currentChain.id)?.getContract(contractAddress);
  }

  public async callContract(contractAddress: string, method: string, args: any[] = []): Promise<any> {
    if (!this.currentChain?.isEVM) {
      throw new Error('Not connected to an EVM chain');
    }

    return await this.clients.get(this.currentChain.id)?.callContract(contractAddress, method, args);
  }

  public async getTransaction(txHash: string): Promise<any> {
    if (!this.currentChain) {
      throw new Error('Not connected to any chain');
    }

    return await this.clients.get(this.currentChain.id)?.getTransaction(txHash);
  }

  public async getTransactionsForAddress(address: string, options?: any): Promise<any[]> {
    if (!this.currentChain) {
      throw new Error('Not connected to any chain');
    }

    return await this.clients.get(this.currentChain.id)?.getTransactionsForAddress(address, options);
  }

  public async getContractEvents(contractAddress: string, eventNames: string[] = [], options?: any): Promise<any[]> {
    if (!this.currentChain?.isEVM) {
      throw new Error('Not connected to an EVM chain');
    }

    return await this.clients.get(this.currentChain.id)?.getContractEvents(contractAddress, eventNames, options);
  }

  // Solana-specific methods
  public async getSolanaAccountInfo(publicKey: string): Promise<any> {
    if (!this.currentChain?.isSolana) {
      throw new Error('Not connected to a Solana chain');
    }

    return await this.clients.get(this.currentChain.id)?.getAccountInfo(publicKey);
  }

  public async getSolanaTokenAccounts(owner: string): Promise<any[]> {
    if (!this.currentChain?.isSolana) {
      throw new Error('Not connected to a Solana chain');
    }

    return await this.clients.get(this.currentChain.id)?.getTokenAccounts(owner);
  }

  // Cosmos-specific methods
  public async getCosmosBalance(address: string): Promise<any> {
    if (!this.currentChain?.isCosmos) {
      throw new Error('Not connected to a Cosmos chain');
    }

    return await this.clients.get(this.currentChain.id)?.getBalance(address);
  }

  public async getCosmosTransactions(address: string): Promise<any[]> {
    if (!this.currentChain?.isCosmos) {
      throw new Error('Not connected to a Cosmos chain');
    }

    return await this.clients.get(this.currentChain.id)?.getTransactions(address);
  }

  public getStatus(): any {
    if (!this.isConnected || !this.currentChain) {
      return {
        connected: false,
        chain: '',
        networkId: null,
        balance: null,
        gasPrice: null,
        contracts: 0,
      };
    }

    const client = this.clients.get(this.currentChain.id);

    return {
      connected: true,
      chain: this.currentChain.id,
      networkId: client?.getNetworkId() || null,
      balance: client?.getBalance() || null,
      gasPrice: client?.getGasPrice() || null,
      contracts: client?.getContractCount() || 0,
    };
  }

  public getCurrentChain(): AlchemyChain | null {
    return this.currentChain;
  }

  public getAllSupportedChains(): AlchemyChain[] {
    return AlchemyChainRegistry.getAllChains();
  }

  public isConnected(): boolean {
    return this.isConnected;
  }
}