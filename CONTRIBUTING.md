# Contributing to SmartMart

First off, thank you for considering contributing to SmartMart! It's people like you that make SmartMart such a great tool.

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

* **Use a clear and descriptive title**
* **Describe the exact steps which reproduce the problem**
* **Provide specific examples to demonstrate the steps**
* **Describe the behavior you observed after following the steps**
* **Explain which behavior you expected to see instead and why**
* **Include screenshots and animated GIFs if possible**

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

* **Use a clear and descriptive title**
* **Provide a step-by-step description of the suggested enhancement**
* **Provide specific examples to demonstrate the steps**
* **Describe the current behavior and explain which behavior you expected to see instead**
* **Explain why this enhancement would be useful**

### Pull Requests

* Fill in the required template
* Do not include issue numbers in the PR title
* Follow the TypeScript/JavaScript styleguide
* Include thoughtfully-worded, well-structured tests
* Document new code
* End all files with a newline

## Development Process

### 1. Fork and Clone

```bash
# Fork the repo on GitHub, then:
git clone https://github.com/your-username/smartmart.git
cd smartmart
```

### 2. Create a Branch

```bash
git checkout -b feature/my-new-feature
# or
git checkout -b fix/bug-description
```

### 3. Set Up Development Environment

```bash
cd smartmart-frontend-next
npm install
cp .env.example .env.local
# Edit .env.local with your values
npm run dev
```

### 4. Make Your Changes

* Write clear, commented code
* Follow existing code style
* Add tests for new features
* Update documentation as needed

### 5. Test Your Changes

```bash
# Run tests
npm test

# Run linter
npm run lint

# Type check
npm run type-check

# E2E tests
npm run test:e2e
```

### 6. Commit Your Changes

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: add new feature"
git commit -m "fix: resolve bug in checkout"
git commit -m "docs: update README"
git commit -m "chore: update dependencies"
```

Types:
* `feat`: New feature
* `fix`: Bug fix
* `docs`: Documentation changes
* `style`: Code style changes (formatting, etc.)
* `refactor`: Code refactoring
* `test`: Adding or updating tests
* `chore`: Maintenance tasks

### 7. Push and Create Pull Request

```bash
git push origin feature/my-new-feature
```

Then create a Pull Request on GitHub.

## Styleguides

### Git Commit Messages

* Use the present tense ("Add feature" not "Added feature")
* Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
* Limit the first line to 72 characters or less
* Reference issues and pull requests liberally after the first line

### TypeScript Styleguide

* Use TypeScript for all new code
* Follow existing code style
* Use meaningful variable names
* Add JSDoc comments for functions
* Prefer `const` over `let`
* Use async/await over promises

### React Styleguide

* Use functional components with hooks
* Keep components small and focused
* Use TypeScript interfaces for props
* Follow the existing component structure
* Use Tailwind CSS for styling

## Project Structure

```
smartmart-frontend-next/
├── src/
│   ├── app/              # Next.js pages (App Router)
│   ├── components/       # React components
│   │   ├── features/     # Feature-specific components
│   │   └── ui/           # Reusable UI components
│   ├── lib/              # Utilities and helpers
│   │   ├── store/        # State management (Zustand)
│   │   └── utils/        # Helper functions
│   └── styles/           # Global styles
```

## Testing

* Write tests for new features
* Update tests when modifying existing features
* Ensure all tests pass before submitting PR
* Aim for high test coverage

## Documentation

* Update README.md if needed
* Add JSDoc comments to functions
* Update relevant documentation in `/docs`
* Include code examples where helpful

## Questions?

Feel free to ask questions by:
* Opening an issue
* Starting a discussion on GitHub Discussions
* Emailing support@smrtmart.com

## Recognition

Contributors will be recognized in our README and release notes.

Thank you for contributing to SmartMart! 🎉
