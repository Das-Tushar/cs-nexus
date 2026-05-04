import { compile } from '@mdx-js/mdx';
import fs from 'fs/promises';
import path from 'path';

const contentDirs = [
  'd:/CS NEXUS/cs-nexus/content/python_programming',
  'd:/CS NEXUS/cs-nexus/content/dbms',
  'd:/CS NEXUS/cs-nexus/content/c_programming'
];

async function testMdx() {
  let hasErrors = false;
  for (const dir of contentDirs) {
    try {
        const files = await fs.readdir(dir);
        const mdxFiles = files.filter(f => f.endsWith('.mdx'));
        for (const file of mdxFiles) {
            const filePath = path.join(dir, file);
            const content = await fs.readFile(filePath, 'utf-8');
            try {
                await compile(content);
            } catch (e) {
                hasErrors = true;
                console.log(`\n❌ Error in ${filePath}: ${e.message}`);
                console.log(`   Line: ${e.line}, Column: ${e.column}`);
            }
        }
    } catch(e) {
        console.log(`Skipping dir ${dir}: ${e.message}`);
    }
  }
  
  if (!hasErrors) {
      console.log('✅ All MDX files passed compilation!');
  }
}

testMdx();
