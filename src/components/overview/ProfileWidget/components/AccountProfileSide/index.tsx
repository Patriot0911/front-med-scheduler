import type { IAccountProfileSideProps } from '@/interfaces/overview/profile';
import ProfileHeader from '../ProfileHeader';

const AccountProfileSide = ({ user, }: IAccountProfileSideProps) => (
  <ProfileHeader fullName={user.fullName} subtitle={user.email} badges={user.roles} />
);

export default AccountProfileSide;
