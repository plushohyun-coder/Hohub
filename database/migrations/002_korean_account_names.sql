-- 기본 계정과목 이름과 설명을 한글로 바꿉니다.
-- 이름이나 설명이 처음 넣은 영어 기본값 그대로인 계정만 바꾸므로, 직접 고친 계정은 그대로 둡니다.
-- Safe to run more than once. Apply after database/schema.sql:
--   psql "$DATABASE_URL" -f database/migrations/002_korean_account_names.sql
BEGIN;

CREATE TEMP TABLE korean_account_names (account_code, english_name, korean_name, english_description, korean_description) ON COMMIT DROP AS
VALUES
    ('1000', 'Cash and Cash Equivalents', '현금및현금성자산', 'All cash accounts', '모든 현금 계정'),
    ('1010', 'Petty Cash', '소액현금', 'Small cash on hand', '사내에 보관하는 소액 현금'),
    ('1020', 'Cash - Operating Account', '보통예금', 'Main operating bank account', '주 거래 은행 계좌'),
    ('1100', 'Accounts Receivable', '매출채권', 'Customer receivables', '고객에게 받을 돈'),
    ('1200', 'Inventory', '재고자산', 'Finished goods and materials', '완제품과 원재료'),
    ('1500', 'Fixed Assets', '유형자산', 'Property and equipment', '부동산과 설비'),
    ('1510', 'Equipment', '비품', 'Office equipment', '사무용 비품'),
    ('1520', 'Accumulated Depreciation', '감가상각누계액', 'Depreciation reserve', '감가상각 누계'),
    ('2000', 'Accounts Payable', '매입채무', 'Vendor payables', '거래처에 줄 돈'),
    ('2100', 'Accrued Expenses', '미지급비용', 'Accrued liabilities', '발생했지만 아직 지급하지 않은 비용'),
    ('2200', 'Short-term Loans', '단기차입금', 'Current portion of debt', '1년 안에 갚을 차입금'),
    ('3000', 'Owner Equity', '자본금', 'Owner contributions', '출자금'),
    ('3100', 'Retained Earnings', '이익잉여금', 'Accumulated profits', '누적 이익'),
    ('4000', 'Sales Revenue', '상품매출', 'Revenue from product sales', '상품 판매 수익'),
    ('4100', 'Service Revenue', '용역매출', 'Revenue from services', '서비스 제공 수익'),
    ('4200', 'Interest Income', '이자수익', 'Interest earned', '받은 이자'),
    ('5000', 'Cost of Goods Sold', '매출원가', 'Direct cost of goods sold', '판매한 상품의 직접 원가'),
    ('5100', 'Salaries and Wages', '급여', 'Employee compensation', '직원 급여'),
    ('5200', 'Rent Expense', '임차료', 'Office rent', '사무실 임차료'),
    ('5300', 'Utilities Expense', '수도광열비', 'Electricity, water, gas', '전기·수도·가스 요금'),
    ('5400', 'Depreciation Expense', '감가상각비', 'Asset depreciation', '자산 감가상각'),
    ('5500', 'Office Supplies Expense', '소모품비', 'Office supplies and materials', '사무용품과 소모품'),
    ('5600', 'Marketing Expense', '광고선전비', 'Advertising and promotion', '광고와 홍보'),
    ('5700', 'Professional Services', '지급수수료', 'Consulting and professional fees', '자문·전문가 수수료');

UPDATE chart_of_accounts ca
SET account_name = k.korean_name, updated_at = CURRENT_TIMESTAMP
FROM korean_account_names k
WHERE ca.account_code = k.account_code AND ca.account_name = k.english_name;

UPDATE chart_of_accounts ca
SET description = k.korean_description, updated_at = CURRENT_TIMESTAMP
FROM korean_account_names k
WHERE ca.account_code = k.account_code AND ca.description = k.english_description;

COMMIT;
