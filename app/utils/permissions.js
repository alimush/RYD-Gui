// 🔐 صلاحيات حسب القسم (department) — يُستخدم في الواجهة والـ API

// الأقسام المسموح لها بإنشاء زبون جديد: Projects و Outdoor فقط
const CREATE_CUSTOMER_DEPARTMENTS = ["project", "outdoor"];

const normalize = (d) => String(d ?? "").trim().toLowerCase();

export function canCreateCustomer(department) {
  const dep = normalize(department);
  if (!dep) return false;
  // "project" / "projects" / "outdoor"
  return CREATE_CUSTOMER_DEPARTMENTS.some((allowed) => dep.startsWith(allowed));
}
