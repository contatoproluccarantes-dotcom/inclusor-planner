import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import Welcome from "@/pages/Welcome";

/**
 * Renders the REAL Welcome component with no app chrome, for embedding
 * inside iframes on the /dev-preview page. Admin-only.
 */
export default function DevPreviewFrame() {
  const { type } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role !== "admin") navigate("/", { replace: true });
  }, [user, navigate]);

  if (!user || user.role !== "admin") return null;

  if (type === "welcome") return <Welcome preview />;
  return null;
}