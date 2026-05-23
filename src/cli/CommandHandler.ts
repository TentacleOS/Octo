export interface CommandHandler {
  execute(args: string[]): Promise<any>;
  getDescription(): string;
  getHelp(): string;
}