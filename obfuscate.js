const JavaScriptObfuscator = require('javascript-obfuscator');
const fs = require('fs');
const path = require('path');

function obfuscateFile(filePath) {
  console.log(`Obfuscating ${filePath}...`);
  const code = fs.readFileSync(filePath, 'utf8');
  const obfuscatedResult = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    debugProtection: false,
    disableConsoleOutput: false,
    identifierNamesGenerator: 'hexadecimal',
    log: false,
    numbersToExpressions: true,
    renameGlobals: false,
    selfDefending: false,
    simplify: true,
    splitStrings: true,
    stringArray: true,
    stringArrayCallsTransform: true,
    stringArrayEncoding: ['base64'],
    stringArrayIndexShift: true,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayThreshold: 0.8
  });
  fs.writeFileSync(filePath, obfuscatedResult.getObfuscatedCode(), 'utf8');
  console.log(`Successfully obfuscated ${filePath}!`);
}

// Backup source files
if (!fs.existsSync('main.src.js')) {
  fs.copyFileSync('main.js', 'main.src.js');
}
if (!fs.existsSync(path.join('excel_site', 'script.src.js'))) {
  fs.copyFileSync(path.join('excel_site', 'script.js'), path.join('excel_site', 'script.src.js'));
}

obfuscateFile('main.js');
obfuscateFile(path.join('excel_site', 'script.js'));
