const core = require('@actions/core');
const github = require('@actions/github');
const { scanFiles } = require('./scanner');
const { formatComment } = require('./formatter');
const { getChangedFiles } = require('./github');

async function run() {
  try {
    const token = core.getInput('github-token', { required: true });
    const severityThreshold = core.getInput('severity-threshold') || 'medium';
    const failOnFindings = core.getInput('fail-on-findings') === 'true';
    const ignorePatterns = JSON.parse(core.getInput('ignore-patterns') || '[]');
    const customRulesPath = core.getInput('custom-rules');

    const octokit = github.getOctokit(token);
    const context = github.context;

    if (!context.payload.pull_request) {
      core.setFailed('This action only works on pull request events');
      return;
    }

    const prNumber = context.payload.pull_request.number;
    const owner = context.repo.owner;
    const repo = context.repo.repo;

    core.info(`Scanning PR #${prNumber} for security issues...`);

    const changedFiles = await getChangedFiles(octokit, owner, repo, prNumber);
    core.info(`Found ${changedFiles.length} changed files`);

    const findings = await scanFiles(changedFiles, {
      severityThreshold,
      ignorePatterns,
      customRulesPath,
    });

    core.setOutput('findings-count', findings.length);
    core.setOutput('findings-json', JSON.stringify(findings));

    if (findings.length > 0) {
      const comment = formatComment(findings);
      
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: prNumber,
        body: comment,
      });

      core.info(`Posted comment with ${findings.length} findings`);

      if (failOnFindings) {
        core.setFailed(`Found ${findings.length} security issues`);
      }
    } else {
      core.info('No security issues found');
    }
  } catch (error) {
    core.setFailed(error.message);
  }
}

run();
