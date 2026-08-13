PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS planning_cycles (
  id TEXT PRIMARY KEY,
  plan_month TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '작성중',
  version INTEGER NOT NULL DEFAULT 1,
  due_date TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  item_code TEXT NOT NULL UNIQUE,
  item_type TEXT NOT NULL,
  model_name TEXT,
  item_name TEXT NOT NULL,
  supplier_name TEXT,
  origin TEXT,
  currency TEXT NOT NULL DEFAULT 'KRW',
  unit_price REAL NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS purchasing_rules (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES items(id),
  moq REAL NOT NULL DEFAULT 1,
  pack_size REAL NOT NULL DEFAULT 1,
  lead_time_days INTEGER NOT NULL DEFAULT 0,
  flex_prev_month REAL NOT NULL DEFAULT 0.2,
  flex_prev_prev_month REAL NOT NULL DEFAULT 0.3,
  valid_from TEXT,
  valid_to TEXT
);

CREATE TABLE IF NOT EXISTS demand_items (
  id TEXT PRIMARY KEY,
  cycle_id TEXT NOT NULL REFERENCES planning_cycles(id),
  source_type TEXT NOT NULL,
  item_code TEXT NOT NULL,
  customer TEXT,
  project TEXT,
  quantity REAL NOT NULL DEFAULT 0,
  need_month TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT '검토중',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inventories (
  id TEXT PRIMARY KEY,
  as_of_date TEXT NOT NULL,
  item_code TEXT NOT NULL,
  normal_qty REAL NOT NULL DEFAULT 0,
  reserved_qty REAL NOT NULL DEFAULT 0,
  blocked_qty REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS open_pos (
  id TEXT PRIMARY KEY,
  po_no TEXT NOT NULL,
  item_code TEXT NOT NULL,
  supplier_name TEXT,
  ordered_qty REAL NOT NULL DEFAULT 0,
  open_qty REAL NOT NULL DEFAULT 0,
  eta TEXT,
  status TEXT NOT NULL DEFAULT '확인중',
  receivable_rate REAL NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bom_items (
  id TEXT PRIMARY KEY,
  parent_model TEXT NOT NULL,
  child_item_code TEXT NOT NULL,
  bom_qty REAL NOT NULL DEFAULT 1,
  required_yn INTEGER NOT NULL DEFAULT 0,
  common_yn INTEGER NOT NULL DEFAULT 0,
  valid_from TEXT,
  valid_to TEXT
);

CREATE TABLE IF NOT EXISTS attachment_rates (
  id TEXT PRIMARY KEY,
  model_code TEXT NOT NULL,
  option_code TEXT NOT NULL,
  rate_3m REAL NOT NULL DEFAULT 0,
  rate_6m REAL NOT NULL DEFAULT 0,
  rate_12m REAL NOT NULL DEFAULT 0,
  selected_period TEXT NOT NULL DEFAULT '6M'
);

CREATE TABLE IF NOT EXISTS usage_averages (
  id TEXT PRIMARY KEY,
  item_code TEXT NOT NULL,
  avg_3m REAL NOT NULL DEFAULT 0,
  avg_6m REAL NOT NULL DEFAULT 0,
  avg_12m REAL NOT NULL DEFAULT 0,
  selected_period TEXT NOT NULL DEFAULT '6M'
);

CREATE TABLE IF NOT EXISTS purchase_plans (
  id TEXT PRIMARY KEY,
  cycle_id TEXT NOT NULL REFERENCES planning_cycles(id),
  item_code TEXT NOT NULL,
  demand_qty REAL NOT NULL DEFAULT 0,
  safety_stock REAL NOT NULL DEFAULT 0,
  available_qty REAL NOT NULL DEFAULT 0,
  open_po_qty REAL NOT NULL DEFAULT 0,
  net_requirement REAL NOT NULL DEFAULT 0,
  final_order_qty REAL NOT NULL DEFAULT 0,
  unit_price REAL NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0,
  flex_status TEXT NOT NULL DEFAULT '비교불가',
  lead_time_status TEXT NOT NULL DEFAULT '확인중',
  manual_adjustment_reason TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS approval_requests (
  id TEXT PRIMARY KEY,
  cycle_id TEXT NOT NULL REFERENCES planning_cycles(id),
  status TEXT NOT NULL DEFAULT '승인대기',
  approver TEXT,
  comment TEXT,
  created_at TEXT NOT NULL,
  decided_at TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  before_json TEXT,
  after_json TEXT,
  actor_id TEXT,
  created_at TEXT NOT NULL
);
