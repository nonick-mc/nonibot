import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

async function loadFont(weight: 500 | 600, text: string) {
  const query = new URLSearchParams({ family: `Noto Sans JP:wght@${weight}`, text });
  const css = await fetch(`https://fonts.googleapis.com/css2?${query}`).then((res) => res.text());
  const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
  if (!url) throw new Error('OGP画像のフォントを取得できませんでした');

  const res = await fetch(url);
  if (!res.ok) throw new Error(`OGP画像のフォントを取得できませんでした (${res.status})`);
  return { name: 'Noto Sans JP', data: await res.arrayBuffer(), weight };
}

interface OgImageProps {
  category?: string;
  title: string;
  description?: string;
}

export async function createOgImage({ category, title, description }: OgImageProps) {
  // LogoIconは<title>まで文字として描画されるため、SVGファイルを画像として読み込む
  const logo = await readFile(join(process.cwd(), 'src/app/og/logo.svg'), 'base64');

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 80,
        backgroundImage: 'linear-gradient(to bottom, #000000, #0b111f)',
        fontFamily: 'Noto Sans JP',
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: next/ogではnext/imageを使えない */}
      <img src={`data:image/svg+xml;base64,${logo}`} alt='' width={97} height={100} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {category && (
          <div style={{ color: '#2563eb', fontSize: 36, fontWeight: 600 }}>{category}</div>
        )}
        <div style={{ color: '#ffffff', fontSize: 72, fontWeight: 600 }}>{title}</div>
        {description && (
          <div style={{ color: '#737373', fontSize: 36, fontWeight: 500, lineHeight: '43px' }}>
            {description}
          </div>
        )}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: await Promise.all([
        loadFont(600, `${category ?? ''}${title}`),
        ...(description ? [loadFont(500, description)] : []),
      ]),
    },
  );
}
