/**
 * Performance Monitoring Utilities
 * Tracks Core Web Vitals and custom performance metrics
 */

import { onCLS, onFID, onFCP, onLCP, onTTFB, onINP, Metric } from 'web-vitals';

interface PerformanceMetrics {
  cls: number | null;
  fid: number | null;
  fcp: number | null;
  lcp: number | null;
  ttfb: number | null;
  inp: number | null;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    cls: null,
    fid: null,
    fcp: null,
    lcp: null,
    ttfb: null,
    inp: null
  };

  constructor() {
    this.initWebVitals();
  }

  private initWebVitals() {
    // Cumulative Layout Shift (CLS)
    onCLS((metric: Metric) => {
      this.metrics.cls = metric.value;
      this.reportMetric('CLS', metric);
    });

    // First Input Delay (FID) - deprecated, using INP instead
    onFID((metric: Metric) => {
      this.metrics.fid = metric.value;
      this.reportMetric('FID', metric);
    });

    // First Contentful Paint (FCP)
    onFCP((metric: Metric) => {
      this.metrics.fcp = metric.value;
      this.reportMetric('FCP', metric);
    });

    // Largest Contentful Paint (LCP)
    onLCP((metric: Metric) => {
      this.metrics.lcp = metric.value;
      this.reportMetric('LCP', metric);
    });

    // Time to First Byte (TTFB)
    onTTFB((metric: Metric) => {
      this.metrics.ttfb = metric.value;
      this.reportMetric('TTFB', metric);
    });

    // Interaction to Next Paint (INP) - new metric
    onINP((metric: Metric) => {
      this.metrics.inp = metric.value;
      this.reportMetric('INP', metric);
    });
  }

  private reportMetric(name: string, metric: Metric) {
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}:`, {
        value: metric.value,
        rating: this.getRating(name, metric.value),
        id: metric.id,
        name: metric.name,
        delta: metric.delta,
        entries: metric.entries
      });
    }

    // Send to analytics in production
    if (process.env.NODE_ENV === 'production') {
      // You can send to Google Analytics, your own analytics, etc.
      this.sendToAnalytics(name, metric);
    }
  }

  private getRating(metricName: string, value: number): 'good' | 'needs-improvement' | 'poor' {
    const thresholds: Record<string, { good: number; poor: number }> = {
      CLS: { good: 0.1, poor: 0.25 },
      FCP: { good: 1800, poor: 3000 },
      LCP: { good: 2500, poor: 4000 },
      TTFB: { good: 800, poor: 1800 },
      FID: { good: 100, poor: 300 },
      INP: { good: 200, poor: 500 }
    };

    const threshold = thresholds[metricName];
    if (!threshold) return 'good';

    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  }

  private sendToAnalytics(name: string, metric: Metric) {
    // Example: Send to Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', name, {
        event_category: 'Web Vitals',
        value: Math.round(metric.value),
        event_label: metric.id,
        non_interaction: true
      });
    }

    // You can also send to your own analytics endpoint
    // fetch('/api/analytics/performance', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ name, metric })
    // });
  }

  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public measurePageLoad() {
    if (typeof window === 'undefined') return;

    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        const metrics = {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
          domInteractive: navigation.domInteractive - navigation.fetchStart,
          pageLoad: navigation.loadEventEnd - navigation.fetchStart
        };

        console.log('[Performance] Page Load Metrics:', metrics);
      }
    });
  }

  public measureImageLoad(imageSrc: string): Promise<number> {
    return new Promise((resolve) => {
      const img = new Image();
      const startTime = performance.now();

      img.onload = () => {
        const loadTime = performance.now() - startTime;
        resolve(loadTime);
      };

      img.onerror = () => {
        resolve(-1); // Error loading
      };

      img.src = imageSrc;
    });
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Initialize page load measurement
if (typeof window !== 'undefined') {
  performanceMonitor.measurePageLoad();
}

export default performanceMonitor;
