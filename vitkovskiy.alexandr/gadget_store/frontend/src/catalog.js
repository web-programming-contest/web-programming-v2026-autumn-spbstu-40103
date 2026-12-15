export function selectGoods(goods, filters, sort) {
  const [key, direction] = sort;
  return goods
    .filter(
      (g) =>
        (!filters.min || g.price >= Number(filters.min)) &&
        (!filters.max || g.price <= Number(filters.max)) &&
        ['type', 'color'].every(
          (k) => !filters[k].length || filters[k].includes(g[k]),
        ),
    )
    .sort(
      (a, b) => direction * (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0),
    );
}
