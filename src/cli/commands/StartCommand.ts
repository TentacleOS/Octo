import { CommandHandler } from './CommandRegistry';
import { Logger } from '../core/utils/Logger';
import { TentacleOS } from '../core/TentacleOS';

export class StartCommand implements CommandHandler {
  private logger: Logger;
  private tentacleOS: TentacleOS;

  constructor(tentacleOS: TentacleOS) {
    this.logger = new Logger('StartCommand');
    this.tentacleOS = tentacleOS;
  }

  public async execute(args: string[]): Promise<any> {
    this.logger.info('Starting tentacleOS...');
    this.tentacleOS.start();
    return { success: true, message: 'tentacleOS started' };
  }

  public getDescription(): string {
    return 'Start tentacleOS daemon';
  }

  public getHelp(): string {
    return 'Usage: octo start\nStarts the tentacleOS daemon';
  }
}