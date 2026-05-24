import { ROUTES } from "@/constants/routes";
import { Product } from "@/types/product";
import HomeProductSection from "./ui/HomeProductSection";

type Props = {
  products: Product[];
};

export default function NewArrivals({ products }: Props) {
  return (
    <HomeProductSection
      eyebrow="Just dropped"
      title="New Arrivals"
      viewAllHref={ROUTES.department("clothing", "men")}
      products={products}
    />
  );
}
