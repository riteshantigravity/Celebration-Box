/** Box customizer option categories — labels match backend `category` field */

export const CUSTOMIZER_CATEGORY_GROUPS = [
  {
    group: 'Packaging & presentation',
    description: 'Box exterior, wrap, and greeting',
    categories: [
      {
        id: 'packaging',
        label: 'Packaging box style',
        shortLabel: 'Box style',
        badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-500/30',
      },
      {
        id: 'ribbon',
        label: 'Wrap ribbon style',
        shortLabel: 'Ribbon',
        badgeClass: 'bg-violet-500/20 text-violet-200 border-violet-500/30',
      },
      {
        id: 'card',
        label: 'Greeting card',
        shortLabel: 'Card',
        badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-500/30',
      },
    ],
  },
  {
    group: 'Box contents',
    description: 'Items placed inside the hamper',
    categories: [
      {
        id: 'addon_item',
        label: 'Gourmet box fillings',
        shortLabel: 'Fillings',
        badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30',
      },
    ],
  },
];

const categoryMap = new Map();
CUSTOMIZER_CATEGORY_GROUPS.forEach((g) => {
  g.categories.forEach((c) => categoryMap.set(c.id, { ...c, group: g.group }));
});

export function getCustomizerCategoryMeta(categoryId) {
  return (
    categoryMap.get(categoryId) || {
      id: categoryId,
      label: categoryId,
      shortLabel: categoryId,
      badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      group: 'Other',
    }
  );
}

export function groupCustomizerOptions(options = []) {
  const buckets = {};
  CUSTOMIZER_CATEGORY_GROUPS.forEach((g) => {
    g.categories.forEach((c) => {
      buckets[c.id] = [];
    });
  });
  options.forEach((opt) => {
    const key = buckets[opt.category] !== undefined ? opt.category : 'addon_item';
    if (!buckets[key]) buckets[key] = [];
    buckets[key].push(opt);
  });
  return CUSTOMIZER_CATEGORY_GROUPS.map((g) => ({
    ...g,
    sections: g.categories.map((c) => ({
      ...c,
      items: buckets[c.id] || [],
    })),
  }));
}
