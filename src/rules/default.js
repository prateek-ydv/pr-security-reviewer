const defaultRules = [
  // Secret Detection
  {
    id: 'aws-access-key',
    pattern: '(A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}',
    message: 'Possible AWS Access Key detected. Use environment variables instead.',
    severity: 'critical',
  },
  {
    id: 'aws-secret-key',
    pattern: '(?i)aws(.{0,20})?(?-i)[\'"][0-9a-zA-Z/+]{40}[\'"]',
    message: 'Possible AWS Secret Key detected. Never commit secrets to code.',
    severity: 'critical',
  },
  {
    id: 'github-token',
    pattern: '(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,}',
    message: 'GitHub token detected. Use secrets management instead.',
    severity: 'critical',
  },
  {
    id: 'generic-api-key',
    pattern: '(?i)(api[_-]?key|apikey|api[_-]?secret)[\'"]?\\s*[:=]\\s*[\'"][a-zA-Z0-9]{16,}[\'"]',
    message: 'Hardcoded API key detected. Use environment variables.',
    severity: 'high',
  },
  {
    id: 'private-key',
    pattern: '-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----',
    message: 'Private key detected in code. Never commit private keys.',
    severity: 'critical',
  },
  {
    id: 'password-in-code',
    pattern: '(?i)(password|passwd|pwd)[\'"]?\\s*[:=]\\s*[\'"][^\'"]{8,}[\'"]',
    message: 'Hardcoded password detected. Use secrets management.',
    severity: 'high',
  },

  // SQL Injection
  {
    id: 'sql-injection',
    pattern: '(?i)(execute|query|raw)\\s*\\([^)]*[\'"`]\\s*\\+|\\$\\{.*\\}.*(?:SELECT|INSERT|UPDATE|DELETE|FROM|WHERE)',
    message: 'Potential SQL injection. Use parameterized queries.',
    severity: 'high',
  },
  {
    id: 'sql-string-concat',
    pattern: '(?i)(?:SELECT|INSERT|UPDATE|DELETE).*[\'"]\\s*\\+\\s*(?!\\s*[\'"])',
    message: 'SQL query with string concatenation. Use parameterized queries.',
    severity: 'high',
  },

  // Command Injection
  {
    id: 'command-injection',
    pattern: '(?i)(exec|spawn|execSync|spawnSync|system|shell_exec|popen)\\s*\\([^)]*\\$|\\+.*\\)',
    message: 'Potential command injection. Sanitize user input.',
    severity: 'high',
  },
  {
    id: 'eval-usage',
    pattern: '\\beval\\s*\\(',
    message: 'Use of eval() is dangerous. Avoid if possible.',
    severity: 'high',
  },

  // XSS
  {
    id: 'innerhtml-usage',
    pattern: '\\.innerHTML\\s*=',
    message: 'Direct innerHTML assignment can lead to XSS. Use textContent or sanitize.',
    severity: 'medium',
  },
  {
    id: 'dangerously-set-html',
    pattern: 'dangerouslySetInnerHTML',
    message: 'dangerouslySetInnerHTML can lead to XSS. Ensure content is sanitized.',
    severity: 'medium',
  },

  // Insecure Configuration
  {
    id: 'cors-wildcard',
    pattern: '(?i)access-control-allow-origin[\'"]?\\s*[:=]\\s*[\'"]\\*[\'"]',
    message: 'CORS wildcard (*) allows any origin. Restrict to specific domains.',
    severity: 'medium',
  },
  {
    id: 'ssl-verify-disabled',
    pattern: '(?i)(verify\\s*=\\s*False|rejectUnauthorized\\s*:\\s*false|CURLOPT_SSL_VERIFYPEER\\s*=>\\s*false)',
    message: 'SSL verification disabled. This makes connections vulnerable to MITM attacks.',
    severity: 'high',
  },
  {
    id: 'debug-enabled',
    pattern: '(?i)(DEBUG\\s*=\\s*True|debug\\s*:\\s*true|NODE_ENV\\s*=\\s*[\'"]development[\'"])',
    message: 'Debug mode may be enabled. Ensure this is not in production.',
    severity: 'low',
  },

  // Sensitive Files
  {
    id: 'env-file-committed',
    pattern: '^\\.env$|^\\.env\\.',
    message: '.env files should not be committed. Add to .gitignore.',
    severity: 'high',
    flags: 'i',
  },

  // Insecure Functions
  {
    id: 'md5-usage',
    pattern: '(?i)\\bmd5\\s*\\(|crypto\\.createHash\\([\'"]md5[\'"]\\)',
    message: 'MD5 is cryptographically weak. Use SHA-256 or bcrypt for passwords.',
    severity: 'medium',
  },
  {
    id: 'sha1-usage',
    pattern: '(?i)\\bsha1\\s*\\(|crypto\\.createHash\\([\'"]sha1[\'"]\\)',
    message: 'SHA-1 is deprecated. Use SHA-256 or stronger.',
    severity: 'low',
  },

  // Logging Sensitive Data
  {
    id: 'logging-sensitive',
    pattern: '(?i)(console\\.log|print|logger\\.).*(?:password|secret|token|api.?key|credential)',
    message: 'Potentially logging sensitive data. Remove before production.',
    severity: 'medium',
  },
];

module.exports = { defaultRules };
