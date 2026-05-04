import fs from 'fs/promises';

const files = [
  'd:/CS NEXUS/cs-nexus/content/python_programming/unit-4.mdx',
  'd:/CS NEXUS/cs-nexus/content/python_programming/unit-5.mdx'
];

async function fixCodeBlocks() {
  for (const file of files) {
    let content = await fs.readFile(file, 'utf-8');
    let lines = content.split('\n');
    let newLines = [];
    let inCode = false;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      let trimmed = line.trim();

      // Heuristic to detect markdown text
      let isMarkdown = trimmed.startsWith('#') || 
                       trimmed.startsWith('* ') || 
                       trimmed.startsWith('- ') || 
                       trimmed.startsWith('**') || 
                       trimmed.startsWith('---') ||
                       trimmed.startsWith('<') ||
                       trimmed.startsWith('>') ||
                       trimmed.startsWith('1.') ||
                       trimmed.startsWith('2.') ||
                       trimmed.startsWith('3.') ||
                       trimmed.startsWith('4.') ||
                       trimmed.startsWith('5.') ||
                       trimmed === '' ||
                       /^[A-Z]/.test(trimmed) || // Starts with a capital letter (sentence)
                       /^\[.*\]/.test(trimmed); // Links

      // Exception: if it's an assignment like `Original: [1, 2, 3]`, wait, sentences start with capital letters.
      // But Python code like `print(...)`, `my_list = ...`, `for i in...`, `def ...`, `text = ...` start with lowercase usually.
      // What about `Original = ...`?
      
      // Let's use a simpler heuristic: If it looks like code, we wrap it.
      // Code looks like: contains `=`, `print(`, `def `, `for `, `import `, `# `, `[`, `]`, `text =`
      
      // Since it's hard to be perfect, let's just match the specific known patterns.
      // Actually, all non-markdown paragraphs in these files seem to be code.
      
      let isCode = !isMarkdown && 
                   (trimmed.includes('=') || 
                    trimmed.includes('print(') || 
                    trimmed.startsWith('def ') || 
                    trimmed.startsWith('for ') ||
                    trimmed.startsWith('import ') ||
                    trimmed.startsWith('while ') ||
                    trimmed.startsWith('if ') ||
                    trimmed.startsWith('elif ') ||
                    trimmed.startsWith('else:') ||
                    trimmed.startsWith('try:') ||
                    trimmed.startsWith('except') ||
                    trimmed.startsWith('return ') ||
                    trimmed.startsWith('# ') ||
                    trimmed.startsWith('my_') ||
                    trimmed.startsWith('text ') ||
                    trimmed.startsWith('dict') ||
                    trimmed.startsWith('list') ||
                    trimmed.startsWith('tuple') ||
                    trimmed.startsWith('set'));

      if (isCode && !inCode) {
        newLines.push('```python');
        inCode = true;
      } else if (!isCode && trimmed !== '' && inCode) {
        newLines.push('```');
        inCode = false;
      }
      
      newLines.push(line);
    }
    
    if (inCode) {
        newLines.push('```');
    }

    await fs.writeFile(file, newLines.join('\n'), 'utf-8');
  }
}

fixCodeBlocks();
