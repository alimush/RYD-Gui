const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @type {(phase: string) => import('next').NextConfig} */
module.exports = (phase) => ({
  // "next dev" يكتب في مجلد مستقل حتى ما يخرّب build الإنتاج في .next
  // لو اشتغل dev و build بنفس الوقت
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",

  webpack: (config) => {
    // يخلي ODBC والمكتبات الأصلية تشتغل طبيعي
    config.externals.push("odbc");
    return config;
  },
});
