import { compile } from '@mdx-js/mdx';
import fs from 'fs/promises';
import path from 'path';

const dir = 'd:/CS NEXUS/cs-nexus/content/python_programming';

async function testMdx() {
  const files = ['unit-1.mdx', 'unit-2.mdx', 'unit-3.mdx', 'unit-6.mdx'];
  for (const file of files) {
    const filePath = path.join(dir, file);
    const content = await fs.readFile(filePath, 'utf-8');
    try {
      await compile(content);
      console.log(`✅ ${file} passed`);
    } catch (e) {
      console.log(`❌ ${file} failed: ${e.message}`);
      console.log(`   Line: ${e.line}, Column: ${e.column}`);
    }
  }
}

testMdx();
