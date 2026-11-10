/**
 * Macra Admin — Pricing Rules Dataset
 */
export const mockPricingRules = [
  {
    id: 'pr-01',
    dishId: 'dish-01',
    dishName: 'Grilled Herb Chicken Bowl',
    cityId: 'hyd-01',
    cityName: 'Hyderabad',
    kitchenId: 'ALL',
    basePricePaise: 34900,
    surgePricePaise: null,
    effectiveFrom: '2026-01-01',
    effectiveTo: '2026-12-31',
    status: 'ACTIVE',
  },
  {
    id: 'pr-02',
    dishId: 'dish-01',
    dishName: 'Grilled Herb Chicken Bowl',
    cityId: 'blr-01',
    cityName: 'Bengaluru',
    kitchenId: 'ALL',
    basePricePaise: 37900, // City pricing tier differential
    surgePricePaise: null,
    effectiveFrom: '2026-01-01',
    effectiveTo: '2026-12-31',
    status: 'ACTIVE',
  },
  {
    id: 'pr-03',
    dishId: 'dish-03',
    dishName: 'Smoked Salmon Quinoa Power Bowl',
    cityId: 'hyd-01',
    cityName: 'Hyderabad',
    kitchenId: 'k-hyd-02', // Premium production hub tier
    basePricePaise: 48900,
    surgePricePaise: 52900,
    effectiveFrom: '2026-02-01',
    effectiveTo: '2026-06-30',
    status: 'ACTIVE',
  },
];

