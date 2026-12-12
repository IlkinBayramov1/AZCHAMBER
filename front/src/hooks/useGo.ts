import { useNavigate } from "react-router-dom";
import { href } from "../app/routes";

/** go("services") or go("services", "request-a-service") — navigates to the page URL (and section). */
export function useGo() {
  const navigate = useNavigate();
  return (page: string, anchor?: string) => navigate(href(page, anchor));
}
