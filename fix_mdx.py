import os
import re

directory = "content/python_programming"

def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    new_lines = []
    in_code_block = False
    
    for i, line in enumerate(lines):
        # Check if the line is indented by 4 spaces or a tab
        is_indented = line.startswith('    ') or line.startswith('\t')
        
        # If it's an empty line, we keep it as is, but we might still be in a code block
        is_empty = line.strip() == ''
        
        if is_indented and not in_code_block and line.strip() != '':
            # Start of a new code block
            # If the previous non-empty line was 'Output:' we use text, otherwise python
            lang = 'python'
            for j in range(i-1, -1, -1):
                if lines[j].strip() != '':
                    if 'Output:' in lines[j] or 'Syntax:' in lines[j]:
                        lang = 'text'
                    break
            
            new_lines.append(f'```{lang}\n')
            new_lines.append(line.lstrip('\t').replace('    ', '', 1)) # remove one level of indent
            in_code_block = True
            
        elif is_indented and in_code_block:
            # Continuing a code block
            new_lines.append(line.lstrip('\t').replace('    ', '', 1))
            
        elif not is_indented and not is_empty and in_code_block:
            # End of a code block
            new_lines.append('```\n')
            new_lines.append(line)
            in_code_block = False
            
        elif is_empty and in_code_block:
            # Empty line inside a code block
            # Check if the next non-empty line is indented. If not, end the block.
            next_is_indented = False
            for j in range(i+1, len(lines)):
                if lines[j].strip() != '':
                    if lines[j].startswith('    ') or lines[j].startswith('\t'):
                        next_is_indented = True
                    break
            
            if next_is_indented:
                new_lines.append('\n')
            else:
                new_lines.append('```\n')
                new_lines.append('\n')
                in_code_block = False
        else:
            new_lines.append(line)

    if in_code_block:
        new_lines.append('```\n')

    # Also escape standalone unescaped < and { outside codeblocks that might still be there.
    # Actually, wrapping all indented blocks should fix 99% of issues.
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.writelines(new_lines)
    print(f"Fixed {filepath}")

for filename in os.listdir(directory):
    if filename.endswith(".mdx"):
        fix_file(os.path.join(directory, filename))
