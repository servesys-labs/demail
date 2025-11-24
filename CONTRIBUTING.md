# Contributing to AINEP

Thank you for your interest in contributing to AINEP! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

1. Check if the issue already exists in [GitHub Issues](https://github.com/servesys-labs/demail/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (Node.js version, OS, etc.)

### Suggesting Features

1. Check existing issues and RFCs first
2. Open an issue describing:
   - The problem you're solving
   - Proposed solution
   - Use cases/examples
   - Impact on existing code

### Pull Requests

1. **Fork the repository**
2. **Create a branch**: `git checkout -b feature/your-feature-name`
3. **Make changes**:
   - Follow existing code style
   - Add tests for new features
   - Update documentation
   - Ensure all tests pass (`npm test`)
4. **Commit**: Use clear, descriptive commit messages
5. **Push**: `git push origin feature/your-feature-name`
6. **Open PR**: Include description of changes and link to related issues

### Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/demail.git
cd demail

# Install dependencies
npm install

# Run tests
npm test

# Run demo
npm run demo
```

## Code Standards

### JavaScript

- Use Node.js 18+ features
- Follow existing code style (prettier formatting)
- Use `json-canonicalize` for canonicalization (RFC 8785)
- Validate all payloads with AJV
- Add JSDoc comments for public functions

### Testing

- Write tests for all new features
- Maintain or improve test coverage
- Use Node.js built-in test runner
- Test edge cases and error conditions

### Documentation

- Update README.md for user-facing changes
- Update RFCs for protocol changes
- Add JSDoc comments for functions
- Include examples in documentation

## Areas Needing Contribution

### High Priority

- **Alias Resolution**: Implement `https://demail.ai/resolve/{alias}` service
- **Inbox Management**: Semantic filtering and auto-responses
- **Discovery Integration**: Connect with AINP discovery service
- **Python SDK**: Full-featured Python implementation

### Medium Priority

- **TypeScript Types**: Add TypeScript definitions
- **More Examples**: Additional demo applications
- **Integration Tests**: End-to-end workflow tests
- **Performance Benchmarks**: Measure and optimize

### Documentation

- **Tutorials**: Step-by-step guides for common tasks
- **API Reference**: Complete API documentation
- **Integration Guides**: How to integrate with AINP
- **Architecture Diagrams**: Visual documentation

## Protocol Changes

For changes to the AINEP protocol:

1. **Update RFCs**: Modify `docs/rfcs/001-AINEP-SPEC.md` or `002-AINEP-Extensions.md`
2. **Update Schemas**: Modify `schemas/ainep-intents.json` if adding new payload types
3. **Update Context**: Modify `contexts/email/v1.jsonld` if adding new terms
4. **Backward Compatibility**: Ensure changes don't break existing implementations
5. **Document Migration**: Provide migration guide if breaking changes

## Questions?

- Open an issue for questions
- Check existing documentation in `docs/`
- Review RFCs for protocol details

Thank you for contributing! 🎉

