import { useAtomValue } from 'jotai';
import { ChevronLeft } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

import APIConfig from '~/components/backend/APIConfig';
import { LuciLayout } from '~/components/shared/LuciLayout';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import {
  resolvedSkinAtom,
  addClashAPIConfig,
  clashAPIConfigsAtom,
  removeClashAPIConfig,
  selectClashAPIConfig,
  selectedClashAPIConfigIndexAtom,
  updateClashAPIConfig,
} from '~/store/app';
import { closeAPIConfigModal } from '~/store/modals';
import type { ClashAPIConfig } from '~/types';

const { useCallback } = React;

export default function BackendPage() {
  const { t } = useTranslation();
  const skin = useAtomValue(resolvedSkinAtom);
  const apiConfigs = useAtomValue(clashAPIConfigsAtom);
  const selectedClashAPIConfigIndex = useAtomValue(selectedClashAPIConfigIndexAtom);

  // /backend 是面板之外的独立路由，选好后端要回到面板，否则 reload 后还停在这页。
  // 同一组件也嵌在面板里的「连接到后端」弹窗中，那时留在原路由
  const isStandalone = useLocation().pathname === '/backend';
  const handleSelectConfig = useCallback(
    (config: ClashAPIConfig) => {
      selectClashAPIConfig(config, isStandalone ? '#/' : undefined);
    },
    [isStandalone],
  );

  const form = (
    <APIConfig
      apiConfigs={apiConfigs}
      selectedClashAPIConfigIndex={selectedClashAPIConfigIndex}
      onAddConfig={addClashAPIConfig}
      onRemoveConfig={removeClashAPIConfig}
      onSelectConfig={handleSelectConfig}
      onUpdateConfig={updateClashAPIConfig}
    />
  );
  if (skin === 'mac') {
    if (!isStandalone) {
      return (
        <>
          {form}
          <footer className="mac-backend-actions">
            <ThemeSwitcher />
            <button
              type="button"
              className="yacd-btn yacd-btn-primary"
              onClick={closeAPIConfigModal}
            >
              {t('done')}
            </button>
          </footer>
        </>
      );
    }
    return (
      <main className="mac-backend-page">
        <header className="mac-backend-actions">
          <Link to="/home">
            <ChevronLeft size={17} aria-hidden="true" />
            {t('dashboard')}
          </Link>
          <ThemeSwitcher />
        </header>
        {form}
      </main>
    );
  }
  if (skin !== 'openwrt') return form;
  return (
    <LuciLayout
      currentPath="/backend"
      navigation={
        <Link
          to={isStandalone ? '/home' : '.'}
          onClick={isStandalone ? undefined : closeAPIConfigModal}
        >
          {t('dashboard')}
        </Link>
      }
    >
      {form}
    </LuciLayout>
  );
}
