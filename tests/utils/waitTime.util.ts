/**
 * Centralized wait time constants for the framework
 * Use these named constants instead of hardcoded timeout values
 */

export const WaitTime = {
  /** 500ms - Animation and transition effects */
  animation: 500,
  
  /** 1000ms - Button clicks and simple interactions */
  interaction: 1000,
  
  /** 1500ms - Form field validation and inline feedback */
  validation: 1500,
  
  /** 2000ms - Standard page navigation */
  navigation: 2000,
  
  /** 3000ms - API response and data fetching */
  apiResponse: 3000,
  
  /** 6000ms - Complex page rendering and data processing */
  pageLoad: 6000,
  
  /** 10000ms - Heavy operations and file processing */
  heavyOperation: 10000,
  
  /** 15000ms - Authentication and session initialization */
  authentication: 15000,
  
  /** 0 - No timeout limit - Tests run until completion (can take 1 min to 1 hour) */
  testTimeout: 0,
} as const;

/**
 * Helper function to wait for a specific duration
 * @param duration - Use WaitTime constants
 * @example await wait(WaitTime.SHORT);
 */
export async function wait(duration: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, duration));
}

/**
 * Type for wait time values
 */
export type WaitTimeValue = typeof WaitTime[keyof typeof WaitTime];
