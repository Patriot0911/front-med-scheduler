import { createContext, useContext } from 'react';
import type { TModalLayout } from '@/interfaces/shared/modal';

export const ModalLayoutContext = createContext<TModalLayout>('dialog');

export const useModalLayout = () => useContext(ModalLayoutContext);

// React context crosses portals: each modal resets it, so a modal opened from a form does not show that form's error
export const ModalFormErrorsContext = createContext(false);

export const useModalFormErrors = () => useContext(ModalFormErrorsContext);
