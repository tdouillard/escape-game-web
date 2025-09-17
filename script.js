/**
 * Main application class for the Vite Boilerplate
 */
class BoilerplateApp {
  constructor() {
    this.counter = 0;
    this.themes = ['theme-default', 'theme-dark', 'theme-colorful'];
    this.currentThemeIndex = 0;
    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    this.setupEventListeners();
    this.updateCounter();
    console.log('🚀 Vite Boilerplate App initialized!');
  }

  /**
   * Set up event listeners for interactive elements
   */
  setupEventListeners() {
    const changeColorBtn = document.getElementById('changeColorBtn');
    const counterBtn = document.getElementById('counterBtn');

    if (changeColorBtn) {
      changeColorBtn.addEventListener('click', () => this.changeTheme());
    }

    if (counterBtn) {
      counterBtn.addEventListener('click', () => this.incrementCounter());
    }
  }

  /**
   * Change the current theme
   */
  changeTheme() {
    // Remove current theme
    document.body.classList.remove(...this.themes);
    
    // Move to next theme
    this.currentThemeIndex = (this.currentThemeIndex + 1) % this.themes.length;
    
    // Apply new theme
    document.body.classList.add(this.themes[this.currentThemeIndex]);
    
    // Update demo output
    this.updateDemoOutput(`Theme changed to: ${this.themes[this.currentThemeIndex]}`);
  }

  /**
   * Increment the counter
   */
  incrementCounter() {
    this.counter++;
    this.updateCounter();
    this.updateDemoOutput(`Counter incremented to: ${this.counter}`);
  }

  /**
   * Update the counter display
   */
  updateCounter() {
    const counterElement = document.getElementById('counter');
    if (counterElement) {
      counterElement.textContent = this.counter;
    }
  }

  /**
   * Update the demo output section
   * @param {string} message - Message to display
   */
  updateDemoOutput(message) {
    const output = document.getElementById('demoOutput');
    if (output) {
      output.innerHTML = `
        <p><strong>Action:</strong> ${message}</p>
        <p><small>Timestamp: ${new Date().toLocaleTimeString()}</small></p>
      `;
    }
  }

  /**
   * Get the current counter value
   * @returns {number} Current counter value
   */
  getCounter() {
    return this.counter;
  }

  /**
   * Reset the counter
   */
  resetCounter() {
    this.counter = 0;
    this.updateCounter();
    this.updateDemoOutput('Counter reset to 0');
  }
}

/**
 * Utility function to format timestamps
 * @param {Date} date - Date object to format
 * @returns {string} Formatted timestamp
 */
export function formatTimestamp(date = new Date()) {
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

/**
 * Utility function for debouncing
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new BoilerplateApp();
});

// Export for testing
export { BoilerplateApp };