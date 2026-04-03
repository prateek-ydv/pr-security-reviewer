const fs = require('fs');
const path = require('path');
const { minimatch } = require('minimatch');
const { defaultRules } = require('./rules/default');
const yaml = require('yaml');

const SEVERITY_ORDER = ['low', 'medium', 'high', 'critical'];

function getSeverityLevel(severity) {
  return SEVERITY_ORDER.indexOf(severity.toLowerCase());
}

function shouldIgnoreFile(filePath, ignorePatterns) {
  return ignorePatterns.some(pattern => minimatch(filePath, pattern));
}

function loadCustomRules(customRulesPath) {
  if (!customRulesPath || !fs.existsSync(customRulesPath)) {
    return [];
  }
  const content = fs.readFileSync(customRulesPath, 'utf8');
  const config = yaml.parse(content);
  return config.rules || [];
}

async function scanFiles(files, options) {
  const { severityThreshold, ignorePatterns, customRulesPath } = options;
  const thresholdLevel = getSeverityLevel(severityThreshold);
  
  const customRules = loadCustomRules(customRulesPath);
  const allRules = [...defaultRules, ...customRules];
  
  const findings = [];

  for (const file of files) {
    if (shouldIgnoreFile(file.filename, ignorePatterns)) {
      continue;
    }

    if (!file.patch) continue;

    const lines = file.patch.split('\n');
    let lineNumber = 0;

    for (const line of lines) {
      if (line.startsWith('@@')) {
        const match = line.match(/@@ -\d+(?:,\d+)? \+(\d+)/);
        if (match) {
          lineNumber = parseInt(match[1], 10) - 1;
        }
        continue;
      }

      if (line.startsWith('+') && !line.startsWith('+++')) {
        lineNumber++;
        const content = line.substring(1);

        for (const rule of allRules) {
          const regex = new RegExp(rule.pattern, rule.flags || 'gi');
          if (regex.test(content)) {
            const severityLevel = getSeverityLevel(rule.severity);
            
            if (severityLevel >= thresholdLevel) {
              findings.push({
                rule: rule.id,
                file: file.filename,
                line: lineNumber,
                severity: rule.severity,
                message: rule.message,
                snippet: content.trim().substring(0, 100),
              });
            }
          }
        }
      } else if (!line.startsWith('-')) {
        lineNumber++;
      }
    }
  }

  return findings.sort((a, b) => 
    getSeverityLevel(b.severity) - getSeverityLevel(a.severity)
  );
}

module.exports = { scanFiles };
