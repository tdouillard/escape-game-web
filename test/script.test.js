import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BoilerplateApp, formatTimestamp, debounce } from '../script.js';

// Mock document methods
global.document = {
  getElementById: vi.fn(),
  addEventListener: vi.fn(),
  body: {
    classList: {
      add: vi.fn(),
      remove: vi.fn(),
    }
  }
};

global.console = {
  log: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
};

describe('BoilerplateApp', () => {
  let app;

  beforeEach(() => {
    vi.clearAllMocks();
    app = new BoilerplateApp();
  });

  it('should initialize with default values', () => {
    expect(app.counter).toBe(0);
    expect(app.themes).toEqual(['theme-default', 'theme-dark', 'theme-colorful']);
    expect(app.currentThemeIndex).toBe(0);
  });

  it('should increment counter', () => {
    const initialCounter = app.getCounter();
    app.incrementCounter();
    expect(app.getCounter()).toBe(initialCounter + 1);
  });

  it('should reset counter', () => {
    app.counter = 5;
    app.resetCounter();
    expect(app.getCounter()).toBe(0);
  });

  it('should change themes cyclically', () => {
    // First call should go to theme-dark
    app.changeTheme();
    expect(app.currentThemeIndex).toBe(1);
    
    // Second call should go to theme-colorful
    app.changeTheme();
    expect(app.currentThemeIndex).toBe(2);
    
    // Third call should cycle back to theme-default
    app.changeTheme();
    expect(app.currentThemeIndex).toBe(0);
  });
});

describe('Utility functions', () => {
  it('should format timestamp', () => {
    const date = new Date('2024-01-01T12:00:00');
    const formatted = formatTimestamp(date);
    expect(formatted).toContain('2024');
    expect(formatted).toContain('12:00:00');
  });

  it('should debounce function calls', (done) => {
    let callCount = 0;
    const testFunction = () => {
      callCount++;
    };
    
    const debouncedFunction = debounce(testFunction, 100);
    
    // Call multiple times quickly
    debouncedFunction();
    debouncedFunction();
    debouncedFunction();
    
    // Should not be called immediately
    expect(callCount).toBe(0);
    
    // Should be called once after the delay
    setTimeout(() => {
      expect(callCount).toBe(1);
      done();
    }, 150);
  });
});