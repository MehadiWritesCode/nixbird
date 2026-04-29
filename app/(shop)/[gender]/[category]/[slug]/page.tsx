import { Metadata } from 'next'

type Props = {
  params: Promise<{ gender: string; category: string; slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params

  // TODO: DB থেকে product fetch — এখন placeholder
  return {
    title: slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
    description: `Shop this product at Nixbird — minimal, premium clothing.`,
    openGraph: {
      title: slug,
      description: `Shop this product at Nixbird.`,
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  return (
    <div>
      <h1>{slug}</h1>
    </div>
  )
}
