import { logger } from './logger.util';

/**
 * Performance Tracker - Tracks test execution time and loading times
 * Provides warnings every 2 minutes for long-running tests
 */
export class PerformanceTracker {
  private startTime: number;
  private stepStartTime: number;
  private testName: string;
  private warningInterval: NodeJS.Timeout | null = null;
  private loadingTimes: Map<string, number> = new Map();
  private stepTimes: Map<string, number> = new Map();

  constructor(testName: string) {
    this.testName = testName;
    this.startTime = Date.now();
    this.stepStartTime = Date.now();
    this.startWarningTimer();
    logger.info(`⏱️ Performance Tracking Started: ${testName}`);
  }

  /**
   * Start warning timer - warns every 2 minutes
   */
  private startWarningTimer() {
    const WARNING_INTERVAL = 2 * 60 * 1000; // 2 minutes
    let warningCount = 0;

    this.warningInterval = setInterval(() => {
      warningCount++;
      const elapsed = this.getElapsedTime();
      logger.warn(`⚠️ Test still running: ${this.testName}`);
      logger.warn(`   Elapsed time: ${elapsed}`);
      logger.warn(`   Warning #${warningCount} (every 2 minutes)`);
    }, WARNING_INTERVAL);
  }

  /**
   * Track loading time for a specific action
   */
  trackLoadingStart(actionName: string) {
    this.stepStartTime = Date.now();
    logger.info(`🔄 Loading started: ${actionName}`);
  }

  /**
   * End loading time tracking
   */
  trackLoadingEnd(actionName: string) {
    const loadTime = Date.now() - this.stepStartTime;
    this.loadingTimes.set(actionName, loadTime);
    logger.info(`✅ Loading completed: ${actionName} (${loadTime}ms)`);
    
    // Warn if loading took more than 10 seconds
    if (loadTime > 10000) {
      logger.warn(`⚠️ Slow loading detected: ${actionName} took ${(loadTime / 1000).toFixed(2)}s`);
    }
  }

  /**
   * Track step execution time
   */
  trackStep(stepName: string, duration: number) {
    this.stepTimes.set(stepName, duration);
    logger.info(`📊 Step completed: ${stepName} (${duration}ms)`);
  }

  /**
   * Get elapsed time since test start
   */
  getElapsedTime(): string {
    const elapsed = Date.now() - this.startTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  }

  /**
   * Get total test duration
   */
  getTotalDuration(): number {
    return Date.now() - this.startTime;
  }

  /**
   * Generate performance report
   */
  generateReport(): PerformanceReport {
    const totalDuration = this.getTotalDuration();
    
    // Calculate total loading time
    let totalLoadingTime = 0;
    this.loadingTimes.forEach(time => totalLoadingTime += time);

    // Find slowest loading action
    let slowestAction = '';
    let slowestTime = 0;
    this.loadingTimes.forEach((time, action) => {
      if (time > slowestTime) {
        slowestTime = time;
        slowestAction = action;
      }
    });

    return {
      testName: this.testName,
      totalDuration,
      totalLoadingTime,
      loadingTimes: Object.fromEntries(this.loadingTimes),
      stepTimes: Object.fromEntries(this.stepTimes),
      slowestAction,
      slowestTime,
      averageLoadingTime: this.loadingTimes.size > 0 ? totalLoadingTime / this.loadingTimes.size : 0,
    };
  }

  /**
   * Log performance report
   */
  logReport() {
    const report = this.generateReport();
    
    logger.info('');
    logger.info('═══════════════════════════════════════════════════════════');
    logger.info('📊 PERFORMANCE REPORT');
    logger.info('═══════════════════════════════════════════════════════════');
    logger.info(`Test: ${report.testName}`);
    logger.info(`Total Duration: ${(report.totalDuration / 1000).toFixed(2)}s`);
    logger.info(`Total Loading Time: ${(report.totalLoadingTime / 1000).toFixed(2)}s`);
    logger.info(`Average Loading Time: ${(report.averageLoadingTime / 1000).toFixed(2)}s`);
    logger.info('');
    logger.info('Loading Times:');
    Object.entries(report.loadingTimes).forEach(([action, time]) => {
      logger.info(`  - ${action}: ${(time / 1000).toFixed(2)}s`);
    });
    logger.info('');
    logger.info('Step Times:');
    Object.entries(report.stepTimes).forEach(([step, time]) => {
      logger.info(`  - ${step}: ${(time / 1000).toFixed(2)}s`);
    });
    logger.info('');
    logger.info(`Slowest Action: ${report.slowestAction} (${(report.slowestTime / 1000).toFixed(2)}s)`);
    logger.info('═══════════════════════════════════════════════════════════');
    logger.info('');
  }

  /**
   * Stop tracking and cleanup
   */
  stop() {
    if (this.warningInterval) {
      clearInterval(this.warningInterval);
      this.warningInterval = null;
    }
    
    const elapsed = this.getElapsedTime();
    logger.info(`⏱️ Performance Tracking Stopped: ${this.testName}`);
    logger.info(`   Total time: ${elapsed}`);
    
    // Log performance report
    this.logReport();
  }
}

/**
 * Performance Report Interface
 */
export interface PerformanceReport {
  testName: string;
  totalDuration: number;
  totalLoadingTime: number;
  loadingTimes: Record<string, number>;
  stepTimes: Record<string, number>;
  slowestAction: string;
  slowestTime: number;
  averageLoadingTime: number;
}

/**
 * Helper function to track test performance
 */
export function trackPerformance(testName: string): PerformanceTracker {
  return new PerformanceTracker(testName);
}
