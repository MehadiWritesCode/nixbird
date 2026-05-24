import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import {
  getDepartments,
  getCategoriesByDepartmentAndGender,
  type Category,
  type Department,
} from "@/lib/queries/categories";

export type DepartmentWithCategories = Department & {
  menCategories: Category[];
  womenCategories: Category[];
};

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const departments = await getDepartments();

  const departmentsWithCategories: DepartmentWithCategories[] =
    await Promise.all(
      departments.map(async (dept) => {
        const [menCategories, womenCategories] = await Promise.all([
          getCategoriesByDepartmentAndGender(dept.slug, "men"),
          getCategoriesByDepartmentAndGender(dept.slug, "women"),
        ]);
        return { ...dept, menCategories, womenCategories };
      }),
    );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar departments={departmentsWithCategories} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
