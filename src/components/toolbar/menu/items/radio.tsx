import { LuRadioTower } from 'react-icons/lu/index';

import { Item } from '../item';

interface RadioProps {
  active: boolean;
  open: () => void;
}

export function Radio({ active, open }: RadioProps) {
  return (
    <Item
      active={active}
      icon={<LuRadioTower />}
      label="音乐电台"
      onClick={open}
    />
  );
}
