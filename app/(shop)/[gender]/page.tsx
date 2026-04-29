import { Metadata } from 'next'

type Props = {
  params: Promise<{ gender: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gender } = await params
  const genderLabel = gender === 'men' ? "Men's" : "Women's"

  return {
    title: `${genderLabel} Collection`,
    description: `Shop Nixbird ${genderLabel} collection — minimal, premium clothing made for the modern generation.`,
    openGraph: {
      title: `${genderLabel} Collection | Nixbird`,
      description: `Shop Nixbird ${genderLabel} collection — minimal, premium clothing.`,
    },
  }
}

export default async function GenderPage({ params }: Props) {
  const { gender } = await params
  return (
    <div>
      <h1>{gender === 'men' ? "Men's" : "Women's"} Collection</h1>
    </div>
  )
}
