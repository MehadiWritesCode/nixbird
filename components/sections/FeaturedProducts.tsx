import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";
import HomeProductSection from "../ui/HomePage/HomeProductSection";

type Props = {
  products: Product[];
};

export default function FeaturedProducts({ products }: Props) {
  return (
    <HomeProductSection
      eyebrow="Handpicked for you"
      title="Our Picks"
      viewAllHref={ROUTES.department("clothing", "men")}
      products={products}
    />
  );
}
