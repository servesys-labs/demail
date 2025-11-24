# Setup Guide for GitHub

This guide helps you initialize the repository and push to GitHub.

## Initial Git Setup

```bash
# Initialize git repository
git init

# Add remote repository
git remote add origin https://github.com/servesys-labs/demail.git

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: AINEP v0.1.0

- Core protocol specification (RFC 001, RFC 002)
- JavaScript SDK with signing/verification
- Schema validation using AJV
- Comprehensive test suite (24 tests)
- Python prototype
- Documentation and examples"

# Push to GitHub (main branch)
git branch -M main
git push -u origin main
```

## Verify Setup

After pushing, verify everything is correct:

```bash
# Check remote
git remote -v

# Check status
git status

# Run tests
npm test

# Run demo
npm run demo
```

## Future Updates

```bash
# Make changes, then:
git add .
git commit -m "Description of changes"
git push origin main
```

## Branching Strategy

For new features:

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "Add feature X"

# Push branch
git push origin feature/your-feature-name

# Create PR on GitHub, then merge to main
```

