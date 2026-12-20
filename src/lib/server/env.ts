export const isDevelopment = process.env.NODE_ENV === "development";

export const isProductionDeployment = process.env.VERCEL_ENV === "production";

export const isDevAuthBypassEnabled =
  isDevelopment &&
  !isProductionDeployment &&
  process.env.DEV_AUTH_BYPASS === "true";
