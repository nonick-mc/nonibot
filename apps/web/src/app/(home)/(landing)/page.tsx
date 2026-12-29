import type { Metadata } from 'next';
import { Separator } from '@/components/ui/separator';
import { CtaSection } from './_section/cta';
import { FaqSection } from './_section/faq';
import { FeatureSection } from './_section/feature';
import { GallerySection } from './_section/gallery';
import { HeroSection } from './_section/hero';

export const metadata: Metadata = {
  title: { absolute: 'nonibot - 次世代のDiscordサーバー管理Bot' },
  description:
    'nonibotは、Discordサーバー運営のサポートに特化したDiscordBotです。コミュニティの雰囲気づくりに役立つ機能から、サーバーのモデレーションを支援する機能まで、サーバー運営に役立つ様々な機能を搭載しています。',
};

export default function Home() {
  return (
    <>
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
