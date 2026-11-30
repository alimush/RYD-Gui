export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { canUserCreateCustomer } from "@/app/utils/customerPermission.server";

// 🔐 هل المستخدم الحالي يقدر ينشئ زبون؟ (تستخدمه الواجهة لإظهار/إخفاء الخيار)
export async function POST(req) {
  try {
    const { RepID, sapUser, sapPass } = await req.json();
    const allowed = await canUserCreateCustomer({ RepID, sapUser, sapPass });
    return NextResponse.json({ allowed });
  } catch (err) {
    console.error("❌ Customer permission check error:", err);
    // عند أي خطأ نمنع (fail closed)
    return NextResponse.json({ allowed: false }, { status: 500 });
  }
}
