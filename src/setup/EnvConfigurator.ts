import { Logger } from '../core/utils/Logger';
import * as path from 'path';
import * as fs from 'fs';

export interface EnvConfiguration {
  alchemyKey: string;
  defaultChain: string;
  agentCount: number;
  redisEnabled: boolean;
  logLevel: string;
}

export class EnvConfigurator {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('EnvConfigurator');
  }

  public async configure(questions: any): Promise<void> {
    this.logger.info('Configuring environment...');

    // Read .env.example
    const examplePath = path.join(process.cwd(), '.env.example');
    const exampleContent = fs.readFileSync(examplePath, 'utf8');

    // Create .env file
    const envPath = path.join(process.cwd(), '.env');
    const envContent = this.processEnvContent(exampleContent, questions);

    fs.writeFileSync(envPath, envContent);
    this.logger.info(`Created .env file with configuration`);

    // Create config directory if needed
    const configDir = path.join(process.cwd(), 'config');
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir);
    }

    // Create config.json from template
    const configTemplate = {
      blockchain: {
        enabled: true,
        alchemyApiKey: questions.alchemyKey,
        defaultChain: questions.defaultChain,
        chains: ['ethereum', 'bsc', 'solana'],
        gasStationEnabled: true,
        debugMode: false,
      },
      model: {
        openRouterApiKey: '', // Could be added later
        defaultModel: 'anthropic/claude-sonnet-4.5',
        routeFallbacks: true,
        maxPrice: 0.1,
      },
      tentacle: {
        agentCount: questions.agentCount,
        swarmEnabled: true,
        coordinatorMode: 'consensus',
        taskProcessorInterval: 1000,
        metricsInterval: 5000,
      },
      // ... other config
    };

    fs.writeFileSync(
      path.join(configDir, 'config.json'),
      JSON.stringify(configTemplate, null, 2)
    );

    this.logger.info('Environment configured successfully!');
  }

  private processEnvContent(content: string, questions: any): string {
    // Replace placeholders in .env.example with actual values
    return content
      .replace('${ALCHEMY_API_KEY}', questions.alchemyKey)
      .replace('${BLOCKCHAIN_DEFAULT_CHAIN}', questions.defaultChain)
      .replace('${AGENT_COUNT}', questions.agentCount.toString())
      .replace('${REDIS_ENABLED}', 'true')
      .replace('${LOG_LEVEL}', 'info');
  }
}