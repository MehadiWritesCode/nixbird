import { Metadata } from "next";
import CartWrapper from "@/components/cart/CartWrapper";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false },
};

export default function Cart() {
  return <CartWrapper />;
}
