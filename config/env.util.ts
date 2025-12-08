import dotenv from 'dotenv';
import envConfig from '../tests/data/envConfig.json';

dotenv.config();

export class Env {
  public static readonly ENV_NAME = process.env.ENV || 'qa';
  
  // @ts-ignore
  private static readonly config = envConfig[this.ENV_NAME];

  public static readonly BASE_URL = process.env.BASE_URL || this.config?.baseUrl || 'https://example.com';
  public static readonly TIMEOUT = this.config?.timeout || 30000;
  
  public static readonly HEADLESS = process.env.HEADLESS === 'true';
  public static readonly SLOW_MO = parseInt(process.env.SLOW_MO || '0', 10);
  
  // Self-Healing Configuration
  public static readonly AUTO_HEAL = process.env.AUTO_HEAL === 'true';
}
