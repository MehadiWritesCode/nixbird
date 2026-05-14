"use client";

import dynamic from "next/dynamic";
import { UserAddress } from "@/lib/queries/account";

const CheckoutPage = dynamic(() => import("./CheckoutPage"), {
  ssr: false,
  loading: () => (
    <div className="max-w-[1060px] mx-auto px-5 py-10">
      <div className="h-8 w-48 animate-pulse mb-8 bg-zinc-100" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 animate-pulse bg-zinc-100" />
        <div className="h-64 animate-pulse bg-zinc-100" />
      </div>
    </div>
  ),
});

type Props = {
  addresses: UserAddress[];
  userId: string;
};

export default function CheckoutWrapper({ addresses, userId }: Props) {
  return <CheckoutPage addresses={addresses} userId={userId} />;
}
