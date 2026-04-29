import { Metadata } from 'next'

type Props = {
  params: Promise<{ gender: string; category: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gender, category } = await params
  const genderLabel = gender === 'men' ? "Men's" : "Women's"
  const categoryLabel = category
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return {
    title: `${genderLabel} ${categoryLabel}`,
    description: `Shop Nixbird ${genderLabel} ${categoryLabel} — minimal, premium clothing made for the modern generation.`,
    openGraph: {
      title: `${genderLabel} ${categoryLabel} | Nixbird`,
      description: `Shop Nixbird ${genderLabel} ${categoryLabel} — minimal, premium clothing.`,
    },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { gender, category } = await params
  const categoryLabel = category
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return (
    <div>
      <h1>{gender === 'men' ? "Men's" : "Women's"} {categoryLabel}</h1>
    </div>
  )
}
