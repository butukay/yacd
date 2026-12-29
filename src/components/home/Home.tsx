import { useAtomValue } from 'jotai';
import { useTranslation } from 'react-i18next';

import { resolvedSkinAtom } from '~/store/app';
import { ClashAPIConfig } from '~/types';

import GraphiteOverview from './GraphiteOverview';
import LuciOverview from './LuciOverview';
import MacOverview from './MacOverview';
import MemoryCard from './MemoryCard';
import StatCards from './StatCards';
import TrafficCard from './TrafficCard';

type Props = {
  apiConfig: ClashAPIConfig;
  selectedChartStyleIndex: number;
};

export default function Home({ apiConfig, selectedChartStyleIndex }: Props) {
  const { t } = useTranslation();
  const skin = useAtomValue(resolvedSkinAtom);
  if (skin === 'mac') {
    return <MacOverview apiConfig={apiConfig} styleIndex={selectedChartStyleIndex} />;
  }
  if (skin === 'openwrt') {
    return <LuciOverview apiConfig={apiConfig} styleIndex={selectedChartStyleIndex} />;
  }
  if (skin === 'graphite-lavender') {
    return <GraphiteOverview apiConfig={apiConfig} styleIndex={selectedChartStyleIndex} />;
  }

  return (
    <div className="yacd-overview px-4 pt-4 pb-8 text-foreground md:px-10 md:pt-7 md:pb-12">
      <header className="mb-6">
        <h1 className="m-0 text-[2rem] leading-[1.15] font-extrabold tracking-[-0.02em] text-foreground-strong">
          {t('Overview')}
        </h1>
      </header>
      <div className="yacd-widgets grid grid-cols-1 gap-5 md:grid-cols-3">
        <StatCards apiConfig={apiConfig} selectedChartStyleIndex={selectedChartStyleIndex} />
        <TrafficCard apiConfig={apiConfig} selectedChartStyleIndex={selectedChartStyleIndex} />
        <MemoryCard apiConfig={apiConfig} selectedChartStyleIndex={selectedChartStyleIndex} />
      </div>
    </div>
  );
}
