import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/product/ProductPage";
import { MARBLE_LISTINGS, getListing } from "@/data/marbles";

type Props = { params: Promise<{ id: string }> };

/** Every lot is prerendered; unknown ids are a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return MARBLE_LISTINGS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = getListing(id);
  if (!listing) return {};
  const title = `${listing.name} — ${listing.finish}, ${listing.thickness} | STON`;
  return {
    title,
    description: listing.description,
    openGraph: { title, description: listing.description },
  };
}

export default async function StonePage({ params }: Props) {
  const { id } = await params;
  if (!getListing(id)) notFound();
  // Keyed so moving between lots starts each page fresh.
  return <ProductPage key={id} id={id} />;
}
