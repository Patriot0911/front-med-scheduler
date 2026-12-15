'use client';

import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { LuCopy } from 'react-icons/lu';
import dayjs from '@/lib/dayjs';
import type { IUserResetLinkTabProps } from '@/interfaces/users/users';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

import styles from '../styles.module.scss';

const EXPIRES_FORMAT = 'DD.MM.YYYY HH:mm';
const QR_SIZE = 168;

const ResetLinkTab = ({ user, mutation, onCancel, }: IUserResetLinkTabProps) => {
  const { t, } = useTranslation(['users', 'common']);
  const resetToken = mutation.data;
  const link = resetToken
    ? `${window.location.origin}/reset-password?token=${encodeURIComponent(resetToken.token)}`
    : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t('passwordModal.link.copied'));
    } catch {
      toast.error(t('passwordModal.link.copyFailed'));
    }
  };

  return (
    <>
      <Modal.Content>
        <p className={styles.description}>{t('passwordModal.link.description')}</p>
        {resetToken && (
          <div className={styles.link}>
            <div className={styles.qr}>
              <QRCodeSVG value={link} size={QR_SIZE} marginSize={1} title={t('passwordModal.link.qrLabel')} />
            </div>
            <div className={styles['link-details']}>
              <Input
                id={'password-reset-link'}
                label={t('passwordModal.link.label')}
                value={link}
                readOnly
                onFocus={(event) => event.target.select()}
                icon={<LuCopy />}
                iconLabel={t('passwordModal.link.copy')}
                onIconClick={copy}
              />
              <span className={styles.expires}>
                {t('passwordModal.link.expiresAt', { date: dayjs(resetToken.expiresAt).format(EXPIRES_FORMAT), })}
              </span>
              <p className={styles.description}>{t('passwordModal.link.handOver')}</p>
            </div>
          </div>
        )}
        <p className={styles.warning} role={'note'}>{t('passwordModal.link.previousWarning')}</p>
      </Modal.Content>
      <Modal.Footer>
        <Button variant={'secondary'} className={'flex-1'} disabled={mutation.isPending} onClick={onCancel}>
          {t('common:actions.close')}
        </Button>
        <Button
          className={'flex-1'}
          disabled={!user || mutation.isPending}
          isLoading={mutation.isPending}
          onClick={() => user && mutation.mutate(user.id)}
        >
          {resetToken ? t('passwordModal.link.createNew') : t('passwordModal.link.create')}
        </Button>
      </Modal.Footer>
    </>
  );
}

export default ResetLinkTab;
