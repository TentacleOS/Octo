import { Logger } from '../core/utils/Logger';
import { ConfigManager } from '../core/config/ConfigManager';
import { DependencyInstaller } from './DependencyInstaller';
import { EnvConfigurator } from './EnvConfigurator';
import { WalletGenerator } from './WalletGenerator';
import { UIInstaller } from './UIInstaller';

export interface SetupQuestions {
  installDependencies: boolean;
  configureEnvironment: boolean;
  generateWallets: boolean;
  installUI: boolean;
  startDaemon: boolean;
  alchemyKey: string;
  defaultChain: string;
  agentCount: number;
}

export class SetupManager {
  private logger: Logger;
  private configManager: ConfigManager;
  private dependencyInstaller: DependencyInstaller;
  private envConfigurator: EnvConfigurator;
  private walletGenerator: WalletGenerator;
  private uiInstaller: UIInstaller;

  constructor() {
    this.logger = new Logger('SetupManager');
    this.configManager = new ConfigManager();
    this.dependencyInstaller = new DependencyInstaller();
    this.envConfigurator = new EnvConfigurator();
    this.walletGenerator = new WalletGenerator();
    this.uiInstaller = new UIInstaller();
  }

  public async askQuestions(): Promise<SetupQuestions> {
    this.logger.info('Welcome to tentacleOS Setup!');
    this.logger.info('Answer a few questions to get started...');

    const responses: SetupQuestions = {
      installDependencies: true,
      configureEnvironment: true,
      generateWallets: true,
      installUI: true,
      startDaemon: true,
      alchemyKey: '',
      defaultChain: 'ethereum',
      agentCount: 4,
    };

    // Simple command-line question asking (will enhance later)
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    // Ask for Alchemy key
    responses.alchemyKey = await new Promise(resolve => {
      readline.question('Enter your Alchemy API key (required for blockchain): ', key => {
        resolve(key.trim());
      });
    });

    // Ask for default chain
    responses.defaultChain = await new Promise(resolve => {
      readline.question(`Default blockchain chain? (${['ethereum', 'bsc', 'solana', 'polygon-pos'].join(', ')}): `, chain => {
        resolve(chain.trim() || 'ethereum');
      });
    });

    // Ask for agent count
    responses.agentCount = await new Promise(resolve => {
      readline.question('Number of agents to run (1-10, default 4): ', count => {
        resolve(parseInt(count.trim()) || 4);
      });
    });

    // Confirm actions
    this.logger.info('\nSummary of actions:');
    this.logger.info('1. Install project dependencies: ✓');
    this.logger.info('2. Configure environment: ✓');
    this.logger.info('3. Generate agent wallets: ✓');
    this.logger.info('4. Install Ink React UI: ✓');
    this.logger.info('5. Start tentacleOS daemon: ✓');

    const confirm = await new Promise(resolve => {
      readline.question('\nContinue with setup? (yes/no): ', answer => {
        resolve(answer.trim().toLowerCase() === 'yes');
      });
    });

    if (!confirm) {
      process.exit(0);
    }

    readline.close();
    return responses;
  }

  public async runSetup(questions: SetupQuestions): Promise<void> {
    this.logger.info('Running setup...');

    // 1. Install dependencies
    if (questions.installDependencies) {
      await this.dependencyInstaller.install();
    }

    // 2. Configure environment
    if (questions.configureEnvironment) {
      await this.envConfigurator.configure(questions);
    }

    // 3. Generate wallets
    if (questions.generateWallets) {
      await this.walletGenerator.generate(questions.agentCount);
    }

    // 4. Install UI
    if (questions.installUI) {
      await this.uiInstaller.install();
    }

    // 5. Start daemon (if requested)
    if (questions.startDaemon) {
      this.startDaemon();
    }

    this.logger.info('Setup completed successfully!');
  }

  private startDaemon(): void {
    console.log('Starting tentacleOS daemon...');
    // Implementation would depend on OS
  }
}