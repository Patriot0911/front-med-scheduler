'use client';

import { useTranslation } from 'react-i18next';
import PasswordGeneratorField from '../../PasswordGeneratorField';
import { TUserForm } from '../user.scheme';

/** Optional initial password of a new user, with a generator and a copy button. */
const InitialPasswordField = () => {
  const { t, } = useTranslation('users');

  return (
    <PasswordGeneratorField<TUserForm>
      name={'password'}
      label={t('password.label')}
      placeholder={t('password.placeholder')}
    />
  );
}

export default InitialPasswordField;
