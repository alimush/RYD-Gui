// 🔐 فحص صلاحية إنشاء زبون على السيرفر فقط (لا تستورده في صفحات الواجهة)
import sql from "mssql";
import { isBlockedDepartment } from "@/app/utils/permissions";

const MSSQL_CONFIG = {
  user: "sa",
  password: "M@mm1234",
  server: "172.30.30.237",
  database: "master",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

const HANA_CONN_STR =
  "DRIVER={HDBODBC};SERVERNODE=hanab1:30015;UID=SYSTEM;PWD=Skytech@1234;CHAR_AS_UTF8=1";

// يتأكد أن رقم المندوب فعلًا مربوط ببيانات SAP المرسلة (حتى ما يُزوَّر RepID من المتصفح)
async function isRepLinkedToSapLogin(repId, sapUser, sapPass) {
  const pool = await sql.connect(MSSQL_CONFIG);
  try {
    const result = await pool
      .request()
      .input("repId", sql.Int, repId)
      .input("sapUser", sql.VarChar, String(sapUser).trim())
      .input("sapPass", sql.VarChar, String(sapPass).trim())
      .query(`
        SELECT TOP 1 [RepID]
        FROM [master].[dbo].[SaleOrderLogin]
        WHERE [RepID] = @repId
          AND LTRIM(RTRIM([sapuser])) = @sapUser
          AND LTRIM(RTRIM([sappass])) = @sapPass
      `);
    return result.recordset.length > 0;
  } finally {
    await pool.close();
  }
}

// قسم المندوب من SAP (OSLP.U_ST_SR_DEPARTMNET)
async function getRepDepartment(repId) {
  const odbc = await import("odbc");
  const conn = await odbc.connect(HANA_CONN_STR);
  try {
    const rows = await conn.query(
      `SELECT "U_ST_SR_DEPARTMNET" AS "Department" FROM "RYD"."OSLP" WHERE "SlpCode" = ?`,
      [repId]
    );
    return rows?.[0]?.Department ?? null;
  } finally {
    await conn.close();
  }
}

// ✅ يرجّع true إذا المستخدم مسموح له ينشئ زبون
// ممنوع: مندوبو قسمي Project و Outdoor، وأي طلب بيانات هويته غير صحيحة
export async function canUserCreateCustomer({ RepID, sapUser, sapPass }) {
  const repId = Number(RepID);
  if (!Number.isInteger(repId) || !sapUser || !sapPass) return false;

  if (!(await isRepLinkedToSapLogin(repId, sapUser, sapPass))) return false;

  const department = await getRepDepartment(repId);
  return !isBlockedDepartment(department);
}
