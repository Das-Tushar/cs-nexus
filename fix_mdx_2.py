import os

directory = "content/python_programming"

def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    # Step 1: Remove all existing fences to reset state
    clean_lines = []
    for line in lines:
        if line.strip() in ['```', '```python', '```text']:
            continue
        clean_lines.append(line)

    # Step 2: Wrap all indented blocks (2+ spaces or 1+ tab) in fenced codeblocks
    new_lines = []
    in_code_block = False
    
    for i, line in enumerate(clean_lines):
        is_empty = line.strip() == ''
        
        # Check if line has content and starts with 2+ spaces or a tab
        has_content = not is_empty
        starts_with_indent = line.startswith('  ') or line.startswith('\t')
        
        # Determine if this line belongs to an indented block
        # Empty lines belong to the block if they are inside it.
        # We end the block only if we encounter a non-empty line that does NOT start with an indent.
        
        if not in_code_block and has_content and starts_with_indent:
            # Start a block
            lang = 'python'
            # Look back to see if it was Output:
            for j in range(i-1, -1, -1):
                if clean_lines[j].strip() != '':
                    if 'Output:' in clean_lines[j] or 'Syntax:' in clean_lines[j]:
                        lang = 'text'
                    break
            new_lines.append(f'```{lang}\n')
            new_lines.append(line)
            in_code_block = True
            
        elif in_code_block and has_content and not starts_with_indent:
            # End the block
            # If the last few lines were empty, they should be outside the block preferably, but it's fine.
            new_lines.append('```\n')
            new_lines.append(line)
            in_code_block = False
            
        else:
            new_lines.append(line)

    if in_code_block:
        new_lines.append('```\n')

    # Also, there's one `# Output:` that is NOT indented in unit-3.mdx!
    # # {'first_name': 'albert', 'last_name': 'einstein', 'location': 'princeton', 'field': 'physics'}
    # This is on line 222 of unit-3.mdx. Since it starts with '#', it has no indent!
    # So it won't be caught. Let's globally escape '{' to '&#123;' in lines starting with '#'
    final_lines = []
    for line in new_lines:
        if line.startswith('#') and '{' in line:
            line = line.replace('{', '&#123;').replace('}', '&#125;')
        final_lines.append(line)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.writelines(final_lines)
    print(f"Fixed {filepath}")

for filename in os.listdir(directory):
    if filename.endswith(".mdx"):
        fix_file(os.path.join(directory, filename))
