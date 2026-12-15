import { useEffect } from 'react';
import { motion, useAnimate, useReducedMotion } from 'framer-motion';
import { IModalFormBodyProps } from '@/interfaces/shared/modal';
import { FieldValues, FormProvider, useFormContext, useFormState } from 'react-hook-form';
import { MOTION_DURATION, SHAKE_KEYFRAMES } from '@/configs/motion.config';
import { cn } from '@/lib/cn';
import { ModalFormErrorsContext, useModalLayout } from '../../context';

import styles from './styles.module.scss';

type TFormWrapperProps = Omit<IModalFormBodyProps, 'methods' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'>;

const INVALID_SELECTOR = '[aria-invalid="true"], [data-invalid="true"]';
const FOCUSABLE_SELECTOR = 'input:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const FormWrapper = ({ children, className, ...props }: TFormWrapperProps) => {
  const layout = useModalLayout();

  return (
    <form
      {...props}
      className={cn(className, styles['modal-body'], layout === 'side' && styles['modal-body--side'])}
    >
      {children}
    </form>
  );
}

/**
 * A form whose request failed (`root.server`, see `applyServerErrors`): marks itself `data-state="error"`
 * (the modal turns red through `:has`), shakes once per failure, brings the first invalid field into view,
 * and drops the error state as soon as the user edits anything.
 */
const FormWithServerErrors = ({ children, className, ...props }: TFormWrapperProps) => {
  const layout = useModalLayout();
  const { control, watch, clearErrors, } = useFormContext();
  const { errors, } = useFormState({ control, });
  const serverError = errors.root?.server;
  const [scope, animate] = useAnimate<HTMLFormElement>();
  const isReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!serverError) return;
    const subscription = watch((_, { type, }) => {
      if (type === 'change') clearErrors('root.server');
    });
    return () => subscription.unsubscribe();
  }, [serverError, watch, clearErrors]);

  useEffect(() => {
    if (!serverError || !scope.current) return;
    if (!isReducedMotion) {
      animate(scope.current, { x: SHAKE_KEYFRAMES, }, { duration: MOTION_DURATION.shake, });
    }
    const frame = requestAnimationFrame(() => {
      const form = scope.current;
      const target = form?.querySelector<HTMLElement>(INVALID_SELECTOR) ?? form?.querySelector<HTMLElement>('[role="alert"]');
      if (!target) return;
      const focusable = target.matches(FOCUSABLE_SELECTOR) ? target : target.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (target.matches(INVALID_SELECTOR)) focusable?.focus({ preventScroll: true, });
      target.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth', block: 'nearest', });
    });
    return () => cancelAnimationFrame(frame);
  }, [serverError, scope, animate, isReducedMotion]);

  return (
    <motion.form
      {...props}
      ref={scope}
      data-state={serverError ? 'error' : undefined}
      className={cn(className, styles['modal-body'], layout === 'side' && styles['modal-body--side'])}
    >
      <ModalFormErrorsContext.Provider value={true}>
        {children}
      </ModalFormErrorsContext.Provider>
    </motion.form>
  );
}

const ModalFormBody = <TFields extends FieldValues, TContext, TTransformed>({
  children,
  methods,
  ...props
}: IModalFormBodyProps<TFields, TContext, TTransformed>) => {
  if (!methods) {
    return (
      <FormWrapper {...props}>
        {children}
      </FormWrapper>
    )
  }

  return (
    <FormProvider {...methods}>
      <FormWithServerErrors {...props}>
        {children}
      </FormWithServerErrors>
    </FormProvider>
  );
}

export default ModalFormBody;
