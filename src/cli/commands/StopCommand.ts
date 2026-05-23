import { CommandHandler } from './CommandRegistry';
import { Logger } from '../core/utils/Logger';
import { TentacleOS } from '../core/TentacleOS';

export class StopCommand implements CommandHandler {
  private logger: Logger;
  private tentacleOS: TentacleOS;

  constructor(tentacleOS: TentacleOS) {
    this.logger = new Logger('StopCommand');
    this.tentacleOS = tentacleOS;
  }

  public async execute(args: string[]): Promise<any> {
    this.logger.info('Stopping tentacleOS...');
    this.tentacleOS.stop();
    return { success: true, message: 'tentacleOS stopped' };
  }

  public getDescription(): string {
    return 'Stop tentacleOS daemon';
  }

  public getHelp(): string {
    return 'Usage: octo stop\nStops the tentacleOS daemon';
  }
}