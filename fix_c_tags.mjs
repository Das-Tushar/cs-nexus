import fs from 'fs/promises';
import path from 'path';

const dirs = [
  'd:/CS NEXUS/cs-nexus/content/c_programming'
];

async function fixTags() {
  for (const dir of dirs) {
    try {
        const files = await fs.readdir(dir);
        const mdxFiles = files.filter(f => f.endsWith('.mdx'));
        for (const file of mdxFiles) {
            const filePath = path.join(dir, file);
            let content = await fs.readFile(filePath, 'utf-8');
            
            // Replace literal tags with markdown headers or empty strings
            content = content.replace(/<Beginner>/g, '## Beginner');
            content = content.replace(/<\/Beginner>/g, '');
            content = content.replace(/<Intermediate>/g, '## Intermediate');
            content = content.replace(/<\/Intermediate>/g, '');
            content = content.replace(/<Advanced>/g, '## Advanced');
            content = content.replace(/<\/Advanced>/g, '');
            
            await fs.writeFile(filePath, content, 'utf-8');
        }
    } catch(e) {
        console.log(`Error in ${dir}: ${e.message}`);
    }
  }
  console.log('C Programming Tags fixed.');
}

fixTags();
