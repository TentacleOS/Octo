export interface AlchemyChain {
  id: string;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  nativeToken: string;
  confirmationsRequired: number;
  isEVM: boolean;
  isSolana: boolean;
  isCosmos: boolean;
  supportsContracts: boolean;
}

export class AlchemyChainRegistry {
  private static chains: Map<string, AlchemyChain> = new Map();
  private static logger: any = console;

  static initialize(alchemyApiKey: string): void {
    this.logger.info('Loading Alchemy chain registry...');

    const basePath = 'https://eth.alchemy.com';
    const solanaPath = 'https://solana.alchemy.com';
    const cosmosPath = 'https://cosmos.alchemy.com';

    // Ethereum and EVM chains
    this.registerChain({
      id: 'ethereum',
      name: 'Ethereum',
      rpcUrl: `${basePath}/v2/${alchemyApiKey}/eth`,
      explorerUrl: 'https://etherscan.io',
      nativeToken: 'ETH',
      confirmationsRequired: 12,
      isEVM: true,
      isSolana: false,
      isCosmos: false,
      supportsContracts: true
    });

    this.registerChain({
      id: 'bsc',
      name: 'BNB Smart Chain',
      rpcUrl: `${basePath}/v2/${alchemyApiKey}/bsc`,
      explorerUrl: 'https://bscscan.com',
      nativeToken: 'BNB',
      confirmationsRequired: 12,
      isEVM: true,
      isSolana: false,
      isCosmos: false,
      supportsContracts: true
    });

    this.registerChain({
      id: 'polygon-pos',
      name: 'Polygon PoS',
      rpcUrl: `${basePath}/v2/${alchemyApiKey}/polygon`,
      explorerUrl: 'https://polygonscan.com',
      nativeToken: 'MATIC',
      confirmationsRequired: 300,
      isEVM: true,
      isSolana: false,
      isCosmos: false,
      supportsContracts: true
    });

    this.registerChain({
      id: 'arbitrum',
      name: 'Arbitrum',
      rpcUrl: `${basePath}/v2/${alchemyApiKey}/arbitrum`,
      explorerUrl: 'https://arbiscan.io',
      nativeToken: 'ETH',
      confirmationsRequired: 200,
      isEVM: true,
      isSolana: false,
      isCosmos: false,
      supportsContracts: true
    });

    this.registerChain({
      id: 'optimism',
      name: 'Optimism',
      rpcUrl: `${basePath}/v2/${alchemyApiKey}/optimism`,
      explorerUrl: 'https://optimistic.etherscan.io',
      nativeToken: 'ETH',
      confirmationsRequired: 200,
      isEVM: true,
      isSolana: false,
      isCosmos: false,
      supportsContracts: true
    });

    this.registerChain({
      id: 'solana',
      name: 'Solana',
      rpcUrl: `${solanaPath}/v2/${alchemyApiKey}/solana`,
      explorerUrl: 'https://solscan.io',
      nativeToken: 'SOL',
      confirmationsRequired: 30,
      isEVM: false,
      isSolana: true,
      isCosmos: false,
      supportsContracts: true
    });

    this.logger.info(`Loaded ${this.getAllChains().length} chains from Alchemy`);
  }

  static registerChain(chain: AlchemyChain): void {
    this.chains.set(chain.id, chain);
  }

  static getChain(chainId: string): AlchemyChain | undefined {
    return this.chains.get(chainId);
  }

  static getAllChains(): AlchemyChain[] {
    return Array.from(this.chains.values());
  }

  static getEVMTChains(): AlchemyChain[] {
    return this.getAllChains().filter(chain => chain.isEVM);
  }

  static getSolanaChains(): AlchemyChain[] {
    return this.getAllChains().filter(chain => chain.isSolana);
  }

  static getCosmosChains(): AlchemyChain[] {
    return this.getAllChains().filter(chain => chain.isCosmos);
  }
}