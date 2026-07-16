export class Logger {
  private readonly started = performance.now();
  private warnings = 0;

  info(message: string): void {
    console.log(`\x1b[36m›\x1b[0m ${message}`);
  }

  success(message: string): void {
    console.log(`\x1b[32m✓\x1b[0m ${message}`);
  }

  warn(message: string): void {
    this.warnings += 1;
    console.warn(`\x1b[33m!\x1b[0m ${message}`);
  }

  summary(questions: number, images: number, duplicates: number): void {
    const elapsed = ((performance.now() - this.started) / 1000).toFixed(1);
    console.log(`\n\x1b[1mSummary\x1b[0m  ${questions} questions · ${images} images · ${this.warnings} warnings · ${duplicates} duplicates · ${elapsed}s`);
  }
}
