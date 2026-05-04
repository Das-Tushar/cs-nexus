import { getCourseUnits, getUnitContent } from "@/lib/mdx";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Home } from "lucide-react";
import React from "react";

export async function generateStaticParams() {
  const fs = await import("fs");
  const path = await import("path");
  const contentDirectory = path.join(process.cwd(), "content");
  
  if (!fs.existsSync(contentDirectory)) return [];
  
  const courses = fs.readdirSync(contentDirectory, { withFileTypes: true })
    .filter(item => item.isDirectory())
    .map(item => item.name);
    
  const paths: { course: string, unit: string }[] = [];
  
  courses.forEach(course => {
    const units = getCourseUnits(course);
    units.forEach(unit => {
      paths.push({
        course,
        unit: unit.slug,
      });
    });
  });

  return paths;
}

export default async function UnitPage({ params }: { params: Promise<{ course: string, unit: string }> }) {
  const { course, unit } = await params;
  const topic = getUnitContent(course, unit);
  
  if (!topic) {
    notFound();
  }

  const components = {
    h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => <h1 className="text-4xl font-bold mt-8 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500" {...props} />,
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => <h2 className="text-2xl font-semibold mt-8 mb-4 text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-800 pb-2" {...props} />,
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => <h3 className="text-xl font-medium mt-6 mb-3 text-gray-800 dark:text-gray-200" {...props} />,
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 mb-6" {...props} />,
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => <ul className="list-disc list-inside space-y-2 mb-6 text-gray-700 dark:text-gray-300" {...props} />,
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => <ol className="list-decimal list-inside space-y-2 mb-6 text-gray-700 dark:text-gray-300" {...props} />,
    strong: (props: React.HTMLAttributes<HTMLElement>) => <strong className="font-bold text-gray-900 dark:text-white" {...props} />,
    pre: (props: React.HTMLAttributes<HTMLPreElement>) => <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-xl overflow-x-auto mb-6 border border-gray-200 dark:border-gray-800" {...props} />,
    code: (props: React.HTMLAttributes<HTMLElement>) => <code className="font-mono text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-1 py-0.5 rounded" {...props} />,
  };

  return (
    <div className="container mx-auto px-4 py-24 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/" className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-blue-500 transition-colors" title="Back to Home">
          <Home className="w-5 h-5" />
        </Link>
        <Link href={`/courses/${course}`} className="text-blue-500 hover:text-blue-600 font-medium">
          &larr; Back to {course.replace("_", " ")}
        </Link>
      </div>
      
      <div className="mb-12 border-b border-gray-200 dark:border-gray-800 pb-8 mt-4">
        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Unit {topic.frontmatter.unit}
        </h1>
      </div>

      <article className="prose prose-lg dark:prose-invert max-w-none">
        <MDXRemote source={topic.content} components={components} />
      </article>
    </div>
  );
}
