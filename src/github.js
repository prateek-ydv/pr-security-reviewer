async function getChangedFiles(octokit, owner, repo, prNumber) {
  const files = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const response = await octokit.rest.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
      page,
      per_page: perPage,
    });

    files.push(...response.data);

    if (response.data.length < perPage) {
      break;
    }
    page++;
  }

  return files.filter(file => 
    file.status !== 'removed' && 
    !isBinaryFile(file.filename)
  );
}

function isBinaryFile(filename) {
  const binaryExtensions = [
    '.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp',
    '.pdf', '.zip', '.tar', '.gz', '.rar',
    '.exe', '.dll', '.so', '.dylib',
    '.woff', '.woff2', '.ttf', '.eot',
    '.mp3', '.mp4', '.avi', '.mov',
  ];
  
  const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'));
  return binaryExtensions.includes(ext);
}

module.exports = { getChangedFiles };
