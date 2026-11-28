// 🔐 صلاحيات المستخدمين — يُستخدم في الواجهة والـ API

// مستخدمو SAP المسموح لهم بإنشاء زبون جديد فقط
const CREATE_CUSTOMER_SAP_USERS = ["kaoutsale", "crm2"];

export const CREATE_CUSTOMER_DENIED_MESSAGE =
  "ليس لديك صلاحية إنشاء حسابات شركاء الأعمال الخاصة بقسم المشاريع والمبيعات الخارجية. / You are not authorized to create Business Partner accounts for Projects & Outdoor.";

const normalize = (v) => String(v ?? "").trim().toLowerCase();

export function canCreateCustomer(sapUser) {
  return CREATE_CUSTOMER_SAP_USERS.includes(normalize(sapUser));
}
