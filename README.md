# 🚀 Vite Web Page Boilerplate

A modern, feature-rich boilerplate for creating web pages using Vite. This template provides a solid foundation for building fast, modern web applications with excellent developer experience.

## ✨ Features

- ⚡ **Vite** - Lightning fast build tool and dev server
- 🎨 **Modern CSS** - CSS custom properties, animations, and responsive design
- 📱 **Mobile First** - Responsive design that works on all devices
- 🧪 **Testing** - Configured with Vitest for unit testing
- 🔧 **Linting** - ESLint with unused imports plugin
- 🚀 **CI/CD** - GitHub Actions for continuous integration and deployment
- 🎭 **Theming** - Multiple color themes with dark mode support
- ♿ **Accessibility** - WCAG compliant with reduced motion and high contrast support

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   ```

4. **Preview production build**
   ```bash
   npm run preview
   ```

## 🛠️ Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |
| `npm run test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |
| `npm run coverage` | Run tests with coverage |

## 📁 Project Structure

```
├── .github/workflows/    # GitHub Actions CI/CD
├── public/              # Static assets
├── src/                 # Source code (optional structure)
├── index.html          # Main HTML file
├── script.js           # Main JavaScript file
├── style.css           # Main stylesheet
├── vite.config.js      # Vite configuration
├── eslint.config.js    # ESLint configuration
└── vitest.config.js    # Vitest configuration
```

## 🎨 Theming

The boilerplate includes three built-in themes:

- **Default** - Clean, modern light theme
- **Dark** - Dark mode with high contrast
- **Colorful** - Vibrant, playful color scheme

Themes can be switched programmatically or you can add your own by defining CSS custom properties.

## 🧪 Testing

This boilerplate uses Vitest for testing. Tests are written in modern JavaScript with support for:

- ES modules
- JSDOM environment for browser APIs
- Coverage reporting
- Watch mode for development

## 🚀 Deployment

The project is configured to automatically deploy to GitHub Pages using GitHub Actions when you push to the `main` branch.

### Manual Deployment

1. Build the project: `npm run build`
2. Deploy the `dist` folder to your hosting provider

## 🔧 Configuration

### Vite Configuration

The `vite.config.js` file is configured for optimal performance:

- Base path for GitHub Pages deployment
- Asset optimization
- Source maps for development
- Public directory handling

### ESLint Configuration

Modern ESLint configuration with:

- ES2022 support
- Module syntax
- Unused imports detection
- Browser globals

## 📱 Browser Support

This boilerplate supports all modern browsers:

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers with CSS Grid support

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

Based on the infrastructure from [crossword-puzzle](https://github.com/tdouillard/crossword-puzzle) project.
