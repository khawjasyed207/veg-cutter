import { PrepUnit, VegetableCategory, VegetableId } from '../types/prep';

export const PREP_UNITS: { value: PrepUnit; label: string; singular: string }[] = [
  { value: 'pieces', label: 'pieces', singular: 'piece' },
  { value: 'grams', label: 'grams', singular: 'gram' },
  { value: 'kilograms', label: 'kilograms', singular: 'kilogram' },
  { value: 'packets', label: 'packets', singular: 'packet' },
];

export const VEGETABLE_CATEGORIES: VegetableCategory[] = [
  {
    id: 'tomato',
    name: 'Tomato',
    subtitle: 'Chopped · Diced',
    tasks: [
      {
        id: 'tomato-chopped',
        vegetableId: 'tomato',
        name: 'Chopped Tomatoes',
        activeVerb: 'Chopping tomatoes',
      },
      {
        id: 'tomato-diced',
        vegetableId: 'tomato',
        name: 'Diced Tomatoes',
        activeVerb: 'Dicing tomatoes',
      },
    ],
  },
  {
    id: 'potato',
    name: 'Potato',
    subtitle: 'Peel · Dice · Cubes',
    tasks: [
      {
        id: 'potato-peel',
        vegetableId: 'potato',
        name: 'Peel Potatoes',
        activeVerb: 'Peeling potatoes',
      },
      {
        id: 'potato-dice',
        vegetableId: 'potato',
        name: 'Dice Potatoes',
        activeVerb: 'Dicing potatoes',
      },
      {
        id: 'potato-cubes',
        vegetableId: 'potato',
        name: 'Cut Potatoes into Cubes',
        activeVerb: 'Cutting potatoes into cubes',
      },
    ],
  },
  {
    id: 'onion',
    name: 'Onion',
    subtitle: 'Red (Pink) · White',
    tasks: [
      {
        id: 'onion-red-peel',
        vegetableId: 'onion',
        name: 'Peel Red (Pink) Onion',
        activeVerb: 'Peeling red onion (pink onion)',
        note: 'Red onion (pink onion)',
      },
      {
        id: 'onion-red-dice',
        vegetableId: 'onion',
        name: 'Dice Red (Pink) Onion',
        activeVerb: 'Dicing red onion (pink onion)',
        note: 'Red onion (pink onion)',
      },
      {
        id: 'onion-white-peel',
        vegetableId: 'onion',
        name: 'Peel White Onion',
        activeVerb: 'Peeling white onion',
        note: 'White onion',
      },
      {
        id: 'onion-white-dice',
        vegetableId: 'onion',
        name: 'Dice White Onion',
        activeVerb: 'Dicing white onion',
        note: 'White onion',
      },
    ],
  },
  {
    id: 'carrot',
    name: 'Carrot',
    subtitle: 'Peel · Cubes',
    tasks: [
      {
        id: 'carrot-peel',
        vegetableId: 'carrot',
        name: 'Peel Carrots',
        activeVerb: 'Peeling carrots',
      },
      {
        id: 'carrot-cubes',
        vegetableId: 'carrot',
        name: 'Cut Carrots into Cubes',
        activeVerb: 'Cutting carrots into cubes',
      },
    ],
  },
  {
    id: 'mushroom',
    name: 'Mushroom',
    subtitle: 'Halves (½) · Slice',
    tasks: [
      {
        id: 'mushroom-halves',
        vegetableId: 'mushroom',
        name: 'Cut Mushrooms into Halves (½)',
        activeVerb: 'Cutting mushrooms into halves (½)',
      },
      {
        id: 'mushroom-slice',
        vegetableId: 'mushroom',
        name: 'Slice Mushrooms',
        activeVerb: 'Slicing mushrooms',
      },
    ],
  },
  {
    id: 'cauliflower',
    name: 'Cauliflower (Gobi)',
    subtitle: 'Florets · Small pieces',
    tasks: [
      {
        id: 'cauliflower-florets',
        vegetableId: 'cauliflower',
        name: 'Cut into Florets',
        activeVerb: 'Cutting cauliflower (gobi) into florets',
      },
      {
        id: 'cauliflower-chop',
        vegetableId: 'cauliflower',
        name: 'Chop into Small Pieces',
        activeVerb: 'Chopping cauliflower (gobi) into small pieces',
      },
    ],
  },
  {
    id: 'ginger',
    name: 'Ginger',
    subtitle: 'Peel · Chop',
    tasks: [
      {
        id: 'ginger-peel',
        vegetableId: 'ginger',
        name: 'Peel Ginger',
        activeVerb: 'Peeling ginger',
      },
      {
        id: 'ginger-chop',
        vegetableId: 'ginger',
        name: 'Chop Ginger',
        activeVerb: 'Chopping ginger',
      },
    ],
  },
];

export function getVegetableById(id: VegetableId): VegetableCategory {
  return VEGETABLE_CATEGORIES.find((v) => v.id === id) ?? VEGETABLE_CATEGORIES[0];
}

export function formatQuantityWithUnit(quantity: number, unit: PrepUnit): string {
  const unitInfo = PREP_UNITS.find((u) => u.value === unit);
  if (!unitInfo) return `${quantity} ${unit}`;
  const label = quantity === 1 ? unitInfo.singular : unitInfo.label;
  return `${quantity} ${label}`;
}
