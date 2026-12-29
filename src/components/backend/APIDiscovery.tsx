import { useAtomValue } from 'jotai';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import Modal from '~/components/shared/Modal';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import { DOES_NOT_SUPPORT_FETCH, errors } from '~/misc/errors';
import { resolvedSkinAtom } from '~/store/app';

type Props = {
  isOpen: boolean;
  onRequestClose: () => void;
  children: React.ReactNode;
};

export default function APIDiscovery({ isOpen, onRequestClose, children }: Props) {
  const skin = useAtomValue(resolvedSkinAtom);
  const { t } = useTranslation();
  if (!window.fetch) {
    const { detail } = errors[DOES_NOT_SUPPORT_FETCH];
    const err = new Error(detail) as Error & { code?: number };
    err.code = DOES_NOT_SUPPORT_FETCH;
    throw err;
  }

  if (skin === 'mac') {
    return (
      <Modal
        isOpen={isOpen}
        className="mac-backend-sheet"
        overlayClassName="bg-black/25 backdrop-blur-[3px]"
        title={t('manage_backends')}
        shouldCloseOnOverlayClick={false}
        onRequestClose={onRequestClose}
      >
        {children}
      </Modal>
    );
  }
  return (
    <Modal
      isOpen={isOpen}
      className="fixed inset-0 translate-x-0 translate-y-0 bg-transparent p-0 rounded-none! shadow-none! flex justify-center overflow-y-auto"
      overlayClassName="bg-background"
      shouldCloseOnOverlayClick={false}
      shouldCloseOnEsc={false}
      onRequestClose={onRequestClose}
    >
      {/* Full width so APIConfig's max-w-full resolves against the viewport instead of shrinking and overflowing left on narrow screens */}
      <div className="relative w-full box-border px-5 max-[30em]:px-4">{children}</div>

      {skin !== 'openwrt' && (
        <div className="fixed bottom-0 right-0 p-4">
          <ThemeSwitcher />
        </div>
      )}
    </Modal>
  );
}
