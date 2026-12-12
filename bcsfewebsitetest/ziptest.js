window.addEventListener('click', async () => {
  const file = await fetch("./folderthings.zip"); //loadds a zip because i do not know how to recursively check folders
  const zip = new JSZip();

  await zip.loadAsync(await file.arrayBuffer());

  const dirHandle = await window.showDirectoryPicker({
    mode: 'readwrite',
    suggestedName: 'extracted_files'
  });

  const dirCache = new Map();

  async function ensureDirectory(root, pathParts) {
    let current = root;
    for (const part of pathParts) {
      current = await current.getDirectoryHandle(part, { create: true });
    }
    return current;
  }

  await Promise.all(Object.entries(zip.files).map(async ([filename, fileObj]) => { //damn. promise all is WAY faster
    if (fileObj.dir) {
      const folderParts = filename.split('/').filter(Boolean);
      await ensureDirectory(dirHandle, folderParts);
      return;
    }

    const pathParts = filename.split('/');
    const fileName = pathParts.pop();
    const parentDir = await ensureDirectory(dirHandle, pathParts);

    const content = await fileObj.async("uint8array");
    const fileHandle = await parentDir.getFileHandle(fileName, {
      create: true
    });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    console.log('Added "' + fileName + '" at path "' + pathParts.join("/") + '"');
    await writable.close();
  }))

  console.log('ZIP extracted successfully to local directory.');
});