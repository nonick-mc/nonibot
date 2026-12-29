import { Links } from '@repo/shared/constants';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/json-ld';
import { Separator } from '@/components/ui/separator';
import { CtaSection } from './_section/cta';
import { FaqSection } from './_section/faq';
import { FeatureSection } from './_section/feature';
import { GallerySection } from './_section/gallery';
import { HeroSection } from './_section/hero';

const description =
  'nonibotは、Discordサーバー運営のサポートに特化したDiscordBotです。コミュニティの雰囲気づくりに役立つ機能から、サーバーのモデレーションを支援する機能まで、サーバー運営に役立つ様々な機能を搭載しています。';

export const metadata: Metadata = {
  title: { absolute: 'nonibot - 次世代のDiscordサーバー管理Bot' },
  description,
};

const jsonLd = {
  '@type': 'SoftwareApplication',
  name: 'nonibot',
  description,
  url: process.env.BETTER_AUTH_URL,
  image: Links.AvatarUrl,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Discord',
  inLanguage: 'ja',
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'JPY' },
  author: {
    '@type': 'Person',
    name: 'NoNICK',
    url: 'https://github.com/nonick-mc',
    sameAs: 'https://x.com/nonick_mc',
  },
  sameAs: 'https://github.com/nonick-mc/nonibot',
};

export default function Home() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <HeroSection />
      <Separator />
      <FeatureSection />
      <Separator />
      <GallerySection />
      <Separator />
      <FaqSection />
      <Separator />
      <CtaSection />
    </>
  );
}
