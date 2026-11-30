// 🔐 صلاحيات إنشاء زبون (BP) — قيم مشتركة بين الواجهة والـ API

// مندوبو هذه الأقسام (OSLP.U_ST_SR_DEPARTMNET) ممنوعون من إنشاء زبون جديد
export const BLOCKED_CREATE_CUSTOMER_DEPARTMENTS = ["project", "outdoor"];

export const CREATE_CUSTOMER_DENIED_MESSAGE =
  "ليس لديك صلاحية إنشاء حسابات شركاء الأعمال الخاصة بقسم المشاريع والمبيعات الخارجية. / You are not authorized to create Business Partner accounts for Projects & Outdoor.";

export function isBlockedDepartment(department) {
  const dep = String(department ?? "").trim().toLowerCase();
  return BLOCKED_CREATE_CUSTOMER_DEPARTMENTS.includes(dep);
}

// 🌐 للواجهة: يسأل السيرفر إذا المستخدم الحالي يقدر ينشئ زبون (أي خطأ = ممنوع)
export async function fetchCanCreateCustomer(user) {
  if (!user?.RepID || !user?.sapUser || !user?.sapPass) return false;
  try {
    const res = await fetch("/api/customers/permission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        RepID: user.RepID,
        sapUser: user.sapUser,
        sapPass: user.sapPass,
      }),
    });
    const data = await res.json();
    return res.ok && data.allowed === true;
  } catch {
    return false;
  }
}
