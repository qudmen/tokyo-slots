export const MIN_BET_CENTS = 100;
export const MAX_BET_CENTS = 100_000;

export function getMaxBetCents(balanceCents: number) {
  return Math.min(MAX_BET_CENTS, Math.max(0, Math.floor(balanceCents)));
}

export function getValidBetCents(value: string, balanceCents: number) {
  const normalizedBet = value.trim();
  if (!/^\d+(?:\.\d{0,2})?$/.test(normalizedBet)) {
    return null;
  }

  const betCents = Math.round(Number(normalizedBet) * 100);
  if (
    !Number.isSafeInteger(betCents) ||
    betCents < MIN_BET_CENTS ||
    betCents > getMaxBetCents(balanceCents)
  ) {
    return null;
  }

  return betCents;
}

export function getBetError(value: string, balanceCents: number) {
  const normalizedBet = value.trim();

  if (!normalizedBet) {
    return "Enter a bet amount";
  }

  if (!/^\d+(?:\.\d{0,2})?$/.test(normalizedBet)) {
    return "Enter a number with up to two decimal places";
  }

  if (getValidBetCents(normalizedBet, balanceCents) === null) {
    return `Bet must be between 1 and ${getMaxBetCents(balanceCents) / 100}`;
  }

  return "";
}
