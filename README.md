# PR Security Reviewer

A GitHub Action that automatically reviews Pull Requests for common security issues and posts actionable comments.

## Features

- **Secret Detection**: Finds hardcoded API keys, tokens, passwords
- **Dependency Vulnerabilities**: Flags known vulnerable packages
- **Security Anti-patterns**: Detects SQL injection, XSS, command injection patterns
- **Sensitive File Detection**: Warns about .env files, private keys, credentials
- **Security Headers**: Checks for missing security headers in web configs

## Usage

Add to your repository's `.github/workflows/security-review.yml`:

```yaml
name: PR Security Review

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  security-review:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: PR Security Review
        uses: prateek-ydv/pr-security-reviewer@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          severity-threshold: 'medium'  # low, medium, high, critical
```

## Configuration

| Input | Description | Default |
|-------|-------------|---------|
| `github-token` | GitHub token for posting comments | Required |
| `severity-threshold` | Minimum severity to report | `medium` |
| `fail-on-findings` | Fail the check if issues found | `false` |
| `ignore-patterns` | Glob patterns to ignore | `[]` |
| `custom-rules` | Path to custom rules file | `null` |

## Security Checks

### 1. Secret Detection
Scans for patterns like:
- AWS Access Keys (`AKIA...`)
- GitHub Tokens (`ghp_...`, `gho_...`)
- Generic API keys and passwords
- Private keys (RSA, SSH)

### 2. Code Security
- SQL injection patterns
- Command injection risks
- XSS vulnerabilities
- Insecure deserialization
- Hardcoded credentials

### 3. Configuration Security
- Exposed debug modes
- Insecure SSL/TLS settings
- Missing security headers
- Overly permissive CORS

### 4. Dependency Security
- Known CVEs in dependencies
- Outdated packages with security fixes

## Example Output

When issues are found, the action posts a comment like:

```
## 🔒 Security Review Results

Found **3 potential security issues** in this PR:

### 🔴 Critical
- `src/config.js:15` - Possible hardcoded AWS access key detected

### 🟠 High  
- `src/api/users.js:42` - Potential SQL injection vulnerability
- `src/utils/exec.js:8` - Command injection risk with user input

### Recommendations
1. Use environment variables for secrets
2. Use parameterized queries instead of string concatenation
3. Sanitize user input before passing to shell commands
```

## Custom Rules

Create a `.security-rules.yml` in your repo:

```yaml
rules:
  - id: no-console-log
    pattern: 'console\.log\('
    message: "Remove console.log statements before merging"
    severity: low
    
  - id: no-fixme
    pattern: 'FIXME|TODO.*security'
    message: "Security-related TODO/FIXME found"
    severity: medium
```

## Local Development

```bash
# Clone the repo
git clone https://github.com/prateek-ydv/pr-security-reviewer.git
cd pr-security-reviewer

# Install dependencies
npm install

# Run tests
npm test

# Run locally on a diff
npm run scan -- --diff HEAD~1
```

## Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

MIT License - see [LICENSE](LICENSE)

---

Built by [Prateek Yadav](https://github.com/prateek-ydv) | DevSecOps Engineer
