import { Config } from './config/ConfigLoader';
import { Logger } from '../utils/Logger';

export class ConfigLoader {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('ConfigLoader');
  }

  public load(): Config {
    this.logger.info('Loading configuration...');

    // Parse environment variables
    const rawConfig = this.parseEnv();

    // Validate configuration
    this.validate(rawConfig);

    // Build final configuration
    const config: Config = {
      blockchain: {
        enabled: rawConfig.BLOCKCHAIN_ENABLED !== 'false',
        alchemyApiKey: rawConfig.ALCHEMY_API_KEY || '',
        defaultChain: rawConfig.BLOCKCHAIN_DEFAULT_CHAIN || 'ethereum',
        chains: this.parseChains(rawConfig.BLOCKCHAIN_CHAINS),
        gasStationEnabled: rawConfig.BLOCKCHAIN_GAS_STATION_ENABLED !== 'false',
        debugMode: rawConfig.BLOCKCHAIN_DEBUG_MODE === 'true',
      },
      model: {
        openRouterApiKey: rawConfig.OPENROUTER_API_KEY || '',
        defaultModel: rawConfig.DEFAULT_MODEL || 'anthropic/claude-sonnet-4.5',
        routeFallbacks: rawConfig.ROUTE_FALLBACKS !== 'false',
        maxPrice: parseFloat(rawConfig.MAX_PRICE || '0.1'),
      },
      tentacle: {
        agentCount: parseInt(rawConfig.AGENT_COUNT || '4'),
        swarmEnabled: rawConfig.SWARM_ENABLED === 'true',
        coordinatorMode: (rawConfig.COORDINATOR_MODE as any) || 'consensus',
        taskProcessorInterval: parseInt(rawConfig.TASK_PROCESSOR_INTERVAL || '1000'),
        metricsInterval: parseInt(rawConfig.METRICS_INTERVAL || '5000'),
      },
      performance: {
        preferSpeed: rawConfig.PREFER_SPEED === 'true',
        preferAccuracy: rawConfig.PREFER_ACCURACY === 'true',
        preferCost: rawConfig.PREFER_COST === 'true',
      },
      ui: {
        theme: (rawConfig.UI_THEME as any) || 'dark',
        startupAnimation: rawConfig.STARTUP_ANIMATION !== 'false',
      },
      rateLimit: {
        requestsPerSecond: parseInt(rawConfig.REQUESTS_PER_SECOND || '10'),
        requestTimeout: parseInt(rawConfig.REQUEST_TIMEOUT || '30'),
      },
      redis: {
        enabled: rawConfig.REDIS_ENABLED === 'true',
        url: rawConfig.REDIS_URL || 'redis://localhost:6379',
        db: parseInt(rawConfig.REDIS_DB || '0'),
      },
      logging: {
        level: (rawConfig.LOG_LEVEL as any) || 'info',
        toFile: rawConfig.LOG_TO_FILE !== 'false',
        file: rawConfig.LOG_FILE || 'logs/tentacleos.log',
      },
      security: {
        maxConcurrentTasks: parseInt(rawConfig.MAX_CONCURRENT_TASKS || '10'),
        taskTimeout: parseInt(rawConfig.TASK_TIMEOUT || '300000'),
      },
    };

    this.logger.info('Configuration loaded successfully');
    return config;
  }

  private parseEnv(): any {
    return process.env;
  }

  private validate(config: any): void {
    if (!config.blockchain.alchemyApiKey) {
      throw new Error('ALCHEMY_API_KEY is required');
    }
  }

  private parseChains(chainsEnv: string | undefined): string[] {
    if (!chainsEnv) return ['ethereum', 'bsc', 'solana'];
    return chainsEnv.split(',').map(chain => chain.trim().toLowerCase());
  }
}