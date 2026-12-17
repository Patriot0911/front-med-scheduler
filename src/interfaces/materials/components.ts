import type { IMyDiscipline } from '../disciplines/material';

export interface IMyDisciplinesListProps {
  disciplines: IMyDiscipline[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
};
