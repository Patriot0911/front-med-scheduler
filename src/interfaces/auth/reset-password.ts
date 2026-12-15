export interface IResetPasswordPayload {
  token: string;
  newPassword: string;
};

/** `invalid`: no token in the link, or the API rejected it (400) */
export type TResetPasswordState = 'form' | 'invalid' | 'success';
