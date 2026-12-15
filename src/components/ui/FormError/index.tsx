'use client';

import { useTranslation } from 'react-i18next';
import { useFormContext, useFormState, type FieldError } from 'react-hook-form';
import { AnimatePresence, motion } from 'framer-motion';
import { LuCircleAlert } from 'react-icons/lu';
import type { IFormErrorProps } from '@/interfaces/ui/form-error';
import { MOTION_DURATION, MOTION_EASE } from '@/configs/motion.config';
import { cn } from '@/lib/cn';
import Button from '../Button';

import styles from './styles.module.scss';

/** The form's request error (`root.server`): appears above the footer, re-flashes on every new failure */
const FormError = ({ className, }: IFormErrorProps) => {
  const { t, } = useTranslation('ui');
  const { control, } = useFormContext();
  const { errors, isSubmitting, submitCount, } = useFormState({ control, });
  const error = errors.root?.server as FieldError | undefined;
  const details = Object.values(error?.types ?? {}).filter((line): line is string => typeof line === 'string');

  return (
    <AnimatePresence initial={false}>
      {error && (
        <motion.div
          key={'form-error'}
          className={styles.wrapper}
          initial={{ height: 0, opacity: 0, y: -4, }}
          animate={{ height: 'auto', opacity: 1, y: 0, }}
          exit={{ height: 0, opacity: 0, }}
          transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE, }}
        >
          <div role={'alert'} className={cn(styles.banner, className)}>
            <span key={submitCount} className={styles.flash} aria-hidden />
            <LuCircleAlert className={styles.icon} aria-hidden />
            <motion.div
              key={`${submitCount}:${error.message}`}
              className={styles.body}
              initial={{ opacity: 0, }}
              animate={{ opacity: 1, }}
              transition={{ duration: MOTION_DURATION.fast, }}
            >
              <p className={styles.message}>{error.message}</p>
              {!!details.length && (
                <ul className={styles.details}>
                  {details.map((line) => <li key={line}>{line}</li>)}
                </ul>
              )}
            </motion.div>
            {error.type === 'retryable' && (
              <Button type={'submit'} size={'sm'} variant={'secondary'} className={styles.retry} disabled={isSubmitting}>
                {t('formError.retry')}
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FormError;
