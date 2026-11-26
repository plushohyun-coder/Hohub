// Korean display helpers for the dashboard: amounts in won and Korean names for stored codes.
// Unknown codes are shown as they are, so a new value in the database never disappears.

const wonFormatter = new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 });

// 226670000 -> "₩226,670,000", -25620000 -> "-₩25,620,000". Missing or invalid values show as ₩0.
export const formatWon = (value) => {
  const amount = Number(value);
  return wonFormatter.format(Number.isFinite(amount) ? amount : 0);
};

export const ACCOUNT_TYPE_LABELS = Object.freeze({
  Asset: '자산',
  Liability: '부채',
  Equity: '자본',
  Revenue: '수익',
  Expense: '비용'
});

export const INVOICE_STATUS_LABELS = Object.freeze({
  DRAFT: '작성 중',
  POSTED: '발행',
  PARTIALLY_PAID: '일부 입금',
  PAID: '입금 완료',
  CANCELLED: '취소'
});

export const BUDGET_STATUS_LABELS = Object.freeze({
  DRAFT: '초안',
  APPROVED: '승인',
  ACTIVE: '집행 중',
  CLOSED: '마감'
});

export const ROLE_LABELS = Object.freeze({
  ADMIN: '관리자',
  ACCOUNTANT: '회계 담당',
  APPROVER: '결재자',
  VIEWER: '조회 전용'
});

export const labelOf = (labels, code) => (Object.hasOwn(labels, code) ? labels[code] : code);
