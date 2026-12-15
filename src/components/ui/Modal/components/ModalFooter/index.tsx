import { IModalFooterProps } from '@/interfaces/shared/modal';
import { cn } from '@/lib/cn';
import { useModalFormErrors, useModalLayout } from '../../context';
import FormError from '../../../FormError';

import styles from './styles.module.scss';

const ModalFooter = ({ children }: IModalFooterProps) => {
  const layout = useModalLayout();
  const hasFormErrors = useModalFormErrors();

  return (
    <>
      {hasFormErrors && <FormError />}
      <footer className={cn(styles['footer'], layout === 'side' && styles['footer--side'])}>
        {children}
      </footer>
    </>
  );
}

export default ModalFooter;
