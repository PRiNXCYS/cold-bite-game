(() => {
  const direct = 'https://expo.dev/artifacts/eas/B51QUiG0fF5SJBX3mCNT9s6Ebnj29AB8v2m07SjBNxI.apk';
  const releases = 'https://github.com/PRiNXCYS/cold-bite-game/releases/latest';
  const button = document.querySelector('#download-button');
  const bottomButton = document.querySelector('#bottom-download');
  const label = document.querySelector('#download-label');
  const note = document.querySelector('#download-note');
  button.href = direct;
  bottomButton.href = direct;
  fetch('https://api.github.com/repos/PRiNXCYS/cold-bite-game/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => response.ok ? response.json() : null)
    .then((release) => {
      const asset = release?.assets?.find((item) => item.name === 'cold-bite.apk');
      if (!asset) return;
      button.href = asset.browser_download_url || direct;
      bottomButton.href = asset.browser_download_url || direct;
      label.textContent = 'DOWNLOAD ANDROID APK';
      note.textContent = `${release.tag_name || 'latest'} · ${Math.max(1, Math.round(asset.size / 1024 / 1024))} MB`;
    })
    .catch(() => { button.href = direct; bottomButton.href = direct; });
})();
