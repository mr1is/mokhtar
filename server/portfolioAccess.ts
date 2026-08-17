export function canManagePortfolio({
  userOpenId,
  userRole,
  ownerOpenId,
}: {
  userOpenId?: string | null;
  userRole?: string | null;
  ownerOpenId?: string | null;
}) {
  return userRole === "admin" || Boolean(ownerOpenId && userOpenId === ownerOpenId);
}
