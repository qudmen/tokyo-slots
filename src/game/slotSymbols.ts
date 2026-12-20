export const slotSymbols = [
  {
    id: "cherry",
    name: "Cherry",
    image: "/artwork/symbols/cherry.svg",
    weight: 30,
    threeOfKindMultiplier: 1.5,
    fourOfKindMultiplier: 5,
  },
  {
    id: "lemon",
    name: "Lemon",
    image: "/artwork/symbols/lemon.svg",
    weight: 25,
    threeOfKindMultiplier: 2,
    fourOfKindMultiplier: 8,
  },
  {
    id: "orange",
    name: "Orange",
    image: "/artwork/symbols/orange.svg",
    weight: 20,
    threeOfKindMultiplier: 2.5,
    fourOfKindMultiplier: 10,
  },
  {
    id: "star",
    name: "Star",
    image: "/artwork/symbols/star.svg",
    weight: 12,
    threeOfKindMultiplier: 3,
    fourOfKindMultiplier: 15,
  },
  {
    id: "bell",
    name: "Bell",
    image: "/artwork/symbols/bell.svg",
    weight: 8,
    threeOfKindMultiplier: 5,
    fourOfKindMultiplier: 25,
  },
  {
    id: "seven",
    name: "Seven",
    image: "/artwork/symbols/seven.svg",
    weight: 5,
    threeOfKindMultiplier: 10,
    fourOfKindMultiplier: 50,
  },
] as const;

export type SlotSymbolId = (typeof slotSymbols)[number]["id"];

export function drawWeightedSymbol(random: () => number = Math.random) {
  let totalWeight = 0;

  for (const symbol of slotSymbols) {
    totalWeight += symbol.weight;
  }

  const roll = random() * totalWeight;
  let cumulativeWeight = 0;

  for (const symbol of slotSymbols) {
    cumulativeWeight += symbol.weight;

    if (roll < cumulativeWeight) {
      return symbol;
    }
  }

  return slotSymbols[slotSymbols.length - 1];
}

export function getSlotOutcome(symbolIds: SlotSymbolId[]) {
  for (const symbol of slotSymbols) {
    let count = 0;

    for (const id of symbolIds) {
      if (id === symbol.id) {
        count += 1;
      }
    }

    if (count === 4) {
      return {
        symbol,
        count: 4 as const,
        multiplier: symbol.fourOfKindMultiplier,
      };
    }

    if (count === 3) {
      return {
        symbol,
        count: 3 as const,
        multiplier: symbol.threeOfKindMultiplier,
      };
    }
  }

  return null;
}
