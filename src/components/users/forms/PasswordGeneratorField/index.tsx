'use client';

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { FieldValues, PathValue, useFormContext, useWatch } from 'react-hook-form';
import toast from 'react-hot-toast';
import { LuCopy, LuRefreshCw } from 'react-icons/lu';
import { generatePassword } from '@/lib/password';
import type { IPasswordGeneratorFieldProps } from '@/interfaces/users/users';
import FormPasswordInput from '@/components/ui/FormPasswordInput';
import Button from '@/components/ui/Button';

import styles from './styles.module.scss';

const PasswordGeneratorField = <T extends FieldValues,>({
  name,
  label,
  placeholder,
  hint,
  disabled,
  required,
}: IPasswordGeneratorFieldProps<T>) => {
  const { t, } = useTranslation('users');
  const { control, setValue, } = useFormContext<T>();
  const password: string = useWatch({ control, name, }) ?? '';
  const [isVisible, setIsVisible] = useState(false);

  const generate = () => {
    setValue(name, generatePassword() as PathValue<T, typeof name>, { shouldDirty: true, shouldTouch: true, shouldValidate: true, });
    // a generated password is meant to be read and passed on
    setIsVisible(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      toast.success(t('password.copied'));
    } catch {
      toast.error(t('password.copyFailed'));
    }
  };

  return (
    <div className={styles.field}>
      <FormPasswordInput<T>
        name={name}
        label={label}
        placeholder={placeholder}
        hint={hint}
        autoComplete={'new-password'}
        disabled={disabled}
        required={required}
        // controlled: "Generate" reveals the password
        isRevealed={isVisible}
        onRevealChange={setIsVisible}
      />
      <div className={styles.actions}>
        <Button
          variant={'ghost'}
          leftIcon={<LuRefreshCw />}
          className={styles.action}
          disabled={disabled}
          onClick={generate}
        >
          {t('password.generate')}
        </Button>
        <Button
          variant={'ghost'}
          leftIcon={<LuCopy />}
          className={styles.action}
          disabled={!password}
          onClick={copy}
        >
          {t('password.copy')}
        </Button>
      </div>
    </div>
  );
}

export default PasswordGeneratorField;
