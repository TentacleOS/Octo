import { CommandHandler } from './CommandRegistry';
import { Logger } from '../core/utils/Logger';
import { TentacleOS } from '../core/TentacleOS';

export class StatusCommand implements CommandHandler {
  private logger: Logger;
  private tentacleOS: TentacleOS;

  constructor(tentacleOS: TentacleOS) {
    this.logger = new Logger('StatusCommand');
    this.tentacleOS = tentacleOS;
  }

  public async execute(args: string[]): Promise<any> {
    this.logger.info('Getting tentacleOS status...');
    const status = this.tentacleOS.getStatus();
    return { success: true, data: status };
  }

  public getDescription(): string {
    return 'Get tentacleOS status';
  }

  public getHelp(): string {
    return 'Usage: octo status\nShows current tentacleOS status';
  }
}