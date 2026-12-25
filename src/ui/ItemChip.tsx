// Objeto con su ilustración; al pasar el mouse se ve su nombre, efecto y receta.
import type React from 'react';
import { ITEM_BY_ID, isAdvancedItem } from '../engine/items';
import { tr } from './i18n';
import { ItemArt } from './ItemArt';

export const itemTooltip = (id: string) => {
  const it = ITEM_BY_ID[id];
  if (!it) return id;
  const recipe = it.recipe ? `\n${tr('Receta: {0} + {1}', ITEM_BY_ID[it.recipe[0]].name, ITEM_BY_ID[it.recipe[1]].name)}` : '';
  return `${it.name}\n${it.desc}${recipe}`;
};

export function ItemChip({
  id,
  small,
  selected,
  onClick,
  onDragStart,
}: {
  id: string;
  small?: boolean;
  selected?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
}) {
  const it = ITEM_BY_ID[id];
  if (!it) return null;
  const adv = isAdvancedItem(id);
  const cls = `item-chip ${adv ? 'adv' : 'basic'}${small ? ' small' : ''}${selected ? ' selected' : ''}`;
  const label = <ItemArt id={id} size={small ? 20 : 42} />;
  if (onClick)
    return (
      <button type="button" className={cls} title={itemTooltip(id)} onClick={onClick} draggable={!!onDragStart} onDragStart={onDragStart}>
        {label}
      </button>
    );
  return (
    <span className={cls} title={itemTooltip(id)} aria-label={it.name}>
      {label}
    </span>
  );
}
