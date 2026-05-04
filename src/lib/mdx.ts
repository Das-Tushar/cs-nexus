import fs from "fs";
import path from "path";
import matter from "gray-matter";

const contentDirectory = path.join(process.cwd(), "content");

export interface UnitFrontmatter {
  course: string;
  unit: number;
  status: string;
}

export function getAllCourses() {
  if (!fs.existsSync(contentDirectory)) return [];
  const items = fs.readdirSync(contentDirectory, { withFileTypes: true });
  return items
    .filter((item) => item.isDirectory())
    .map((item) => item.name);
}

export function getCourseUnits(courseSlug: string) {
  const courseDirectory = path.join(contentDirectory, courseSlug);
  if (!fs.existsSync(courseDirectory)) return [];
  
  const fileNames = fs.readdirSync(courseDirectory);
  const units = fileNames
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map((fileName) => {
      const fullPath = path.join(courseDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data } = matter(fileContents);
      return {
        slug: fileName.replace(/\.mdx$/, ""),
        frontmatter: data as UnitFrontmatter,
      };
    });
    
  return units.sort((a, b) => a.frontmatter.unit - b.frontmatter.unit);
}

export function getUnitContent(courseSlug: string, unitSlug: string) {
  const fullPath = path.join(contentDirectory, courseSlug, `${unitSlug}.mdx`);
  if (!fs.existsSync(fullPath)) return null;
  
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);
  
  // Quick fix: remove any 1. <Beginner> tags if they exist from older generations
  let cleanedContent = content;
  cleanedContent = cleanedContent.replace(/<Beginner>/gi, "");
  cleanedContent = cleanedContent.replace(/<\/Beginner>/gi, "");
  cleanedContent = cleanedContent.replace(/<Intermediate>/gi, "");
  cleanedContent = cleanedContent.replace(/<\/Intermediate>/gi, "");
  cleanedContent = cleanedContent.replace(/<Advanced>/gi, "");
  cleanedContent = cleanedContent.replace(/<\/Advanced>/gi, "");
  
  // Fix Python type output like <class 'str'> — MDX treats these as JSX tags
  cleanedContent = cleanedContent.replace(/<class '([^']+)'>/g, "\`<class '$1'>\`");
  
  // Fix bare <...> patterns that are not valid JSX or HTML tags (e.g., <stdin>, <class ...>)
  // Replace any remaining angle-bracket words that aren't standard HTML/JSX tags
  cleanedContent = cleanedContent.replace(/<(stdin|stdout|stderr|module|built-in|function|method|property|object)([^>]*)>/gi, (_, tag, rest) => {
    return `\`<${tag}${rest}>\``;
  });
  
  // Fix lines that have bare < or > used as comparison arrows (e.g. in tables or plain text)
  // We look for patterns like "< word" or "word >" that are NOT already in backtick blocks
  // Escape < and > only in lines that look like plain text output lines (starting with "<class" etc.)
  cleanedContent = cleanedContent.replace(/^(<class [^`\n]+>)$/gm, (match) => {
    if (match.includes('`')) return match;
    return `\`${match}\``;
  });
  
  return {
    slug: unitSlug,
    frontmatter: data as UnitFrontmatter,
    content: cleanedContent,
  };
}
