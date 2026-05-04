import fs from 'fs/promises';
import path from 'path';

const dirs = [
  'd:/CS NEXUS/cs-nexus/content/python_programming',
  'd:/CS NEXUS/cs-nexus/content/dbms',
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
            
            // Fix Beginner, Intermediate, Advanced tags
            content = content.replace(/##\s*<Beginner>/g, '## Beginner');
            content = content.replace(/##\s*<Intermediate>/g, '## Intermediate');
            content = content.replace(/##\s*<Advanced>/g, '## Advanced');
            content = content.replace(/#\s*<Beginner>/g, '# Beginner');
            content = content.replace(/#\s*<Intermediate>/g, '# Intermediate');
            content = content.replace(/#\s*<Advanced>/g, '# Advanced');
            
            await fs.writeFile(filePath, content, 'utf-8');
        }
    } catch(e) {
        console.log(`Error in ${dir}: ${e.message}`);
    }
  }
  console.log('Tags fixed.');
}

fixTags();
