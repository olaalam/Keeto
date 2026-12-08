import { Outlet } from "react-router-dom";
import useAuthStore from "@/store/useAuthStore";
import { can } from "@/lib/permissions";
import Forbidden from "@/Pages/Forbidden";

export default function RequirePermission({
  permission,
  action = "view",
  children,
}) {
  const user = useAuthStore((state) => state.user);

  if (!can(user, permission, action)) {
    return <Forbidden />;
  }

  return children ?? <Outlet />;
}
