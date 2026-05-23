import { CommandHandler } from './CommandHandler';
import { SetupCommand } from '../commands/SetupCommand';
import { StartCommand } from '../commands/StartCommand';
import { StopCommand } from '../commands/StopCommand';
import { StatusCommand } from '../commands/StatusCommand';
import { ExecCommand } from '../commands/ExecCommand';
import { AgentsCommand } from '../commands/AgentsCommand';
import { ModelsCommand } from '../commands/ModelsCommand';
import { TasksCommand } from '../commands/TasksCommand';
import { ConfigCommand } from '../commands/ConfigCommand';
import { LoginCommand } from '../commands/LoginCommand';
import { LogoutCommand } from '../commands/LogoutCommand';
import { DashboardCommand } from '../commands/DashboardCommand';

export class CommandRegistry {
  private commands: Map<string, CommandHandler> = new Map();
  private logger: any;

  constructor() {
    this.logger = console; // Will use proper logger later
  }

  public register(command: string, handler: CommandHandler): void {
    this.commands.set(command, handler);
  }

  public registerAll(tentacleOS: any): void {
    // Register all built-in commands
    this.register('setup', new SetupCommand());
    this.register('start', new StartCommand(tentacleOS));
    this.register('stop', new StopCommand(tentacleOS));
    this.register('status', new StatusCommand(tentacleOS));
    this.register('exec', new ExecCommand());
    this.register('agents', new AgentsCommand());
    this.register('models', new ModelsCommand());
    this.register('tasks', new TasksCommand());
    this.register('config', new ConfigCommand());
    this.register('login', new LoginCommand());
    this.register('logout', new LogoutCommand());
    this.register('dashboard', new DashboardCommand());
    // Add more commands as needed
  }

  public getHandler(command: string): CommandHandler | undefined {
    return this.commands.get(command);
  }

  public getAllCommands(): string[] {
    return Array.from(this.commands.keys());
  }

  public getHelp(): string {
    let help = 'Available commands:\n';
    for (const [command, handler] of this.commands) {
      help += `\n${command} - ${handler.getDescription()}\n`;
      help += `  Usage: octo ${command} [args]\n`;
      help += `  ${handler.getHelp()}\n`;
    }
    return help;
  }
}