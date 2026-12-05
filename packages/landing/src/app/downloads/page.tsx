import type { Metadata } from 'next';
import type { FC } from 'react';
import { PiBrowser, PiGithubLogo } from 'react-icons/pi';
import DownloadsTemplate from '@/components/templates/DownloadsTemplate';
import type { DownloadCell } from '@/components/templates/DownloadsTemplate';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download Claude Usage Widget — the free, open-source browser extension that shows your Claude plan usage on companion.claude.ai — for Chromium and Firefox.',
  alternates: { canonical: '/downloads/' },
};

const REPO = 'https://github.com/hieudoanm/companion.claude.ai';
const RELEASES = `${REPO}/releases/latest/download`;
const EXTENSION = `${REPO}/tree/master/packages/extensions/browsers`;

const CELLS: DownloadCell[] = [
  {
    name: 'Chromium',
    icon: PiBrowser,
    desc: 'Chrome, Edge, Brave, Arc — Manifest V3 build.',
    assets: [
      { label: '.crx', href: `${RELEASES}/claude-usage-v3.crx` },
      { label: '.zip', href: `${RELEASES}/claude-usage-v3.zip` },
    ],
  },
  {
    name: 'Firefox',
    icon: PiBrowser,
    desc: 'Firefox and other WebExtensions-compatible browsers — Manifest V2 build.',
    assets: [
      { label: '.xpi', href: `${RELEASES}/claude-usage-v2.xpi` },
      { label: '.zip', href: `${RELEASES}/claude-usage-v2.zip` },
    ],
  },
  {
    name: 'Source',
    icon: PiGithubLogo,
    desc: 'Build it yourself — the extension is plain TypeScript + webpack.',
    assets: [
      { label: 'Repository', href: EXTENSION },
      { label: 'Latest release', href: `${REPO}/releases/latest` },
    ],
  },
];

const Downloads: FC = () => (
  <DownloadsTemplate
    title="Download Claude Usage Widget"
    tagline="A free, open-source browser extension that shows your Claude plan usage — the 5-hour session window and the weekly allowance — in a floating widget on claude.ai."
    sections={[{ cells: CELLS, cols: 'sm:grid-cols-3' }]}
  />
);

export default Downloads;
