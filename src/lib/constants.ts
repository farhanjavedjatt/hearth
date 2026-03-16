export const PAYMENT_METHODS = [
  { value: "credit_card", label: "Credit Card" },
  { value: "debit_card", label: "Debit Card" },
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "digital_wallet", label: "Digital Wallet" },
  { value: "auto_pay", label: "Auto Pay" },
  { value: "direct_deposit", label: "Direct Deposit" },
  { value: "check", label: "Check" },
] as const;

export const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  checking: "Checking",
  savings: "Savings",
  cash: "Cash",
  credit_card: "Credit Card",
  wallet: "Digital Wallet",
  investment: "Investment",
};

export const FREQUENCY_LABELS: Record<string, string> = {
  daily: "Daily",
  weekly: "Weekly",
  biweekly: "Bi-weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
};

export const CHART_COLORS = [
  "#1B4332",
  "#2D6A4F",
  "#40916C",
  "#5B8A72",
  "#C5962A",
  "#D4A053",
  "#E8C468",
  "#C44536",
  "#4A6FA5",
  "#7B68A5",
  "#8B5E3C",
  "#B57A9A",
];
