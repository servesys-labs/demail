# Git Commands for Initial Push

## First Time Setup

```bash
# 1. Initialize git repository
git init

# 2. Add remote repository
git remote add origin https://github.com/servesys-labs/demail.git

# 3. Stage all files
git add .

# 4. Create initial commit
git commit -m "Initial commit: AINEP v0.1.0

- Core protocol specification (RFC 001, RFC 002)
- JavaScript SDK with signing/verification
- Schema validation using AJV
- Comprehensive test suite (24 tests)
- Python prototype
- Documentation and examples
- MIT License"

# 5. Set main branch and push
git branch -M main
git push -u origin main
```

## Verify Everything Works

```bash
# Check remote is set correctly
git remote -v

# Should show:
# origin  https://github.com/servesys-labs/demail.git (fetch)
# origin  https://github.com/servesys-labs/demail.git (push)

# Run tests to ensure everything works
npm test

# Should show: 24 tests passing
```

## If You Need to Force Push (Empty Repo)

If the GitHub repo is empty and you need to force push:

```bash
git push -u origin main --force
```

**Note**: Only use `--force` if the remote repository is empty or you're sure you want to overwrite it.
