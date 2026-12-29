import CategoryPage from "@/components/CategoryPage";

export default async function CategoryDetailsPage({ params }) {
  const { slug } = await params;
  return <CategoryPage slug={slug} />;
}
