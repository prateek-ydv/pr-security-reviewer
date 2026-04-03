const SEVERITY_EMOJI = {
  critical: '🔴',
  high: '🟠',
  medium: '🟡',
  low: '🔵',
};

const SEVERITY_LABEL = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

function groupBySeverity(findings) {
  return findings.reduce((acc, finding) => {
    const severity = finding.severity.toLowerCase();
    if (!acc[severity]) {
      acc[severity] = [];
    }
    acc[severity].push(finding);
    return acc;
  }, {});
}

function formatComment(findings) {
  const grouped = groupBySeverity(findings);
  const severityOrder = ['critical', 'high', 'medium', 'low'];

  let comment = '## 🔒 Security Review Results\n\n';
  comment += `Found **${findings.length} potential security issue${findings.length === 1 ? '' : 's'}** in this PR:\n\n`;

  for (const severity of severityOrder) {
    const items = grouped[severity];
    if (!items || items.length === 0) continue;

    const emoji = SEVERITY_EMOJI[severity];
    const label = SEVERITY_LABEL[severity];

    comment += `### ${emoji} ${label}\n\n`;

    for (const finding of items) {
      comment += `- \`${finding.file}:${finding.line}\` - ${finding.message}\n`;
      if (finding.snippet) {
        comment += `  \`\`\`\n  ${finding.snippet}\n  \`\`\`\n`;
      }
    }
    comment += '\n';
  }

  comment += '---\n\n';
  comment += '### 📚 Resources\n\n';
  comment += '- [OWASP Top 10](https://owasp.org/www-project-top-ten/)\n';
  comment += '- [Secure Coding Guidelines](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/)\n\n';
  comment += '*Powered by [PR Security Reviewer](https://github.com/prateek-ydv/pr-security-reviewer)*';

  return comment;
}

module.exports = { formatComment };
