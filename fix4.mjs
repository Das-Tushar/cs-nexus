import fs from 'fs/promises';

async function fix() {
  let content = await fs.readFile('content/python_programming/unit-4.mdx', 'utf-8');
  content = content.replace(/```\s*student\.update\(\{"city": "New York", "age": 22\}\) # Update multiple or add new\s*```python/, 'student.update({"city": "New York", "age": 22}) # Update multiple or add new');
  await fs.writeFile('content/python_programming/unit-4.mdx', content, 'utf-8');
}

fix();
