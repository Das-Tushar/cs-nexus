import { getAllCourses, getCourseUnits } from "@/lib/mdx";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const courses = getAllCourses();
  return courses.map((course) => ({
    course,
  }));
}

export default async function CoursePage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  const units = getCourseUnits(course);

  if (!units || units.length === 0) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-24 max-w-4xl">
      <div className="mb-12 border-b border-gray-200 dark:border-gray-800 pb-8">
        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight capitalize">
          {course.replace("_", " ")}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-4 text-lg">
          Select a unit to start learning.
        </p>
      </div>

      <div className="space-y-4">
        {units.map((unit) => (
          <Link href={`/courses/${course}/${unit.slug}`} key={unit.slug}>
            <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-blue-500 dark:hover:border-blue-500 transition-colors shadow-sm cursor-pointer group mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-blue-500 transition-colors">
                Unit {unit.frontmatter.unit}
              </h2>
              <p className="text-sm text-gray-500 mt-2 capitalize">Status: {unit.frontmatter.status}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
