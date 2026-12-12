let isstart = true

    let sendMessage;
    async function TEST() {
        return new Promise(resolve => {
            sendMessage = resolve;
        });
    }
    function O(input) {// the O is shorthand for 'option'
        sendMessage(String(input));
    }

let zipResolve;

const donewithzipfetch = new Promise(resolve => { zipResolve = resolve; }); //no clue if this is redundant. might not be...? i really dont know if this is necesary. i am not good at programming
(async () => {
  const file = await fetch("./folderthings.zip"); //loadds a zip because i do not know how to recursively check folders
  const zip = new JSZip();

  await zip.loadAsync(await file.arrayBuffer());
  zipResolve(zip);
})()


/*
//old thing trying to figure out if i could hook input() to something other than prompt()
//later realized i was being dumb, and could have just called a promise(i SWEAR i tried making it work but asyncio wasnt working)
class StdinHandler {
  constructor(results, options) {
    this.results = results;
    this.idx = 0;
    Object.assign(this, options);
  }

  async stdin() {
    return await TEST();
  }
}
*/

const output = document.getElementById("output");
const code = document.getElementById("code");

function addToOutput(s) {
    output.value += ">>>" + code.value + "\n" + s + "\n";
}

output.value = "Initializing...\n";
// init Pyodide
async function main() {
    let pyodide = await loadPyodide();
    await pyodide.loadPackage(["urllib3", "requests", "pyyaml", "micropip"]);
    const micropip = pyodide.pyimport("micropip");
    await micropip.install(["bcsfe", "asyncio"])

    //pyodide.setStdin(new StdinHandler());
    
    output.value += "Ready!\n";
    return pyodide;
}
let pyodideReadyPromise = main();



document.getElementById("test").addEventListener('click', async () => {
  console.log('button clicked');
donewithzipfetch.then(async (zip) => {
console.log('promise resolved');

  const dirHandle = await window.showDirectoryPicker({
    mode: 'readwrite',
    suggestedName: 'extracted_files'
  });
    const debug = true
  if (!debug) {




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
    await writable.close();
    console.log('Added "' + fileName + '" at path "' + pathParts.join("/") + '"');
  }))

  console.log('ZIP extracted successfully to local directory.');
  }
   
    let pyodide = await pyodideReadyPromise;
    if (isstart) {
        const nativefs = await pyodide.mountNativeFS("/home/pyodide/.local/share/bcsfe", dirHandle);
        isstart = false;
    }
    pyodide.runPython(`
      import os
      print(os.listdir('/home/pyodide/.local/share/bcsfe'))
    `);
    try {
        pyodide.runPythonAsync(await (await fetch("./battlecats.py")).text());
        let output = pyodide.runPython(code.value);
        addToOutput(output);
    } catch (err) {
        addToOutput(err);
    }
    }); 
});
