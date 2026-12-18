export const slugs = [
  "customer-churn-revenue", "workforce-attrition", "financial-reporting-risk",
  "atlas", "enterprise-rag", "sent1nel", "digital-asset-management",
  "traffic-management", "self-service-analytics",
];
export const projectPath = id => "/projects/" + slugs[Number(id) - 1] + "/";
export function projectId(path) {
  const route = /^\/projects\/([a-z0-9-]+)\/?$/.exec(path);
  return route ? slugs.indexOf(route[1]) + 1 : 0;
}
