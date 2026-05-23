import { ConfigLoader } from './config/ConfigLoader';
import { EnvLoader } from './config/EnvLoader';

// Load environment variables
EnvLoader.load();

// Load configuration
const config = new ConfigLoader().load();

// Export for use in other modules
export { config };

// Log configuration (in development only)
if (process.env.NODE_ENV !== 'production') {
  console.log('Configuration loaded:', config);
}