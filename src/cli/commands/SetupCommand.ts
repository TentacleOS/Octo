import { CommandHandler } from './CommandRegistry';
import { SetupManager } from '../setup/SetupManager';
import { Logger } from '../core/utils/Logger';

export class SetupCommand implements CommandHandler {
  private setupManager: SetupManager;
  private logger: Logger;

  constructor() {
    this.setupManager = new SetupManager();
    this.logger = new Logger('SetupCommand');
  }

  public async execute(args: string[]): Promise<any> {
    this.logger.info('Starting tentacleOS Setup...');

    // Ask user questions
    const responses = await this.setupManager.askQuestions();

    // Run setup process
    await this.setupManager.runSetup(responses);

    this.logger.info('Setup complete! tentacleOS is ready to use.');
    this.logger.info('Next steps:');
    this.logger.info('1. Start tentacleOS: octo start');
    this.logger.info('2. Access dashboard: octo dashboard');
    this.logger.info('3. Check status: octo status');

    return { success: true, message: 'Setup complete' };
  }

  public getDescription(): string {
    return 'Setup tentacleOS (one-time installation)';
  }

  public getHelp(): string {
    return 'Usage: octo setup\nAutomatically installs dependencies, configures environment, and generates wallets';
  }
}