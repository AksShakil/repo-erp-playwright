import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function saveData(fileName, rootKey, item) {
  const filePath = path.join(__dirname, '..', 'data', fileName);
  let file = {};

  try {
    const content = fs.readFileSync(filePath, 'utf-8').trim();
    if (content) file = JSON.parse(content);
  } catch {
    // missing or unreadable file — start fresh
  }

  if (!file[rootKey]) file[rootKey] = [];
  file[rootKey].push(item);
  fs.writeFileSync(filePath, JSON.stringify(file, null, 2));
}

export default saveData;
