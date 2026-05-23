import * as dotenv from 'dotenv';
import { ConfigLoader } from './config/ConfigLoader';

export class EnvLoader {
  public static load(): void {
    // Load .env file if it exists
    const envPath = `${process.cwd()}/.env`;
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
    } else {
      console.warn('No .env file found, using default environment variables');
    }

    // Validate required variables
    this.validate();
  }

  private static validate(): void {
    const requiredVars = ['ALCHEMY_API_KEY'];
    for (const requiredVar of requiredVars) {
      if (!process.env[requiredVar]) {
        throw new Error(`Required environment variable ${requiredVar} is missing`);
      }
    }
  }
}