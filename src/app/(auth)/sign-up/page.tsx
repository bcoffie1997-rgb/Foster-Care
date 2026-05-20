import Link from "next/link";
import { AuthPanel } from "../auth-panel";

export default function SignUpPage() {
  return (
    <AuthPanel
      isSignUp
      title="Get started free"
      subtitle="Up to 4 children, all features, free forever for foster parents."
      cta="Send magic link"
      bottom={
        <span>
          Already have an account?{" "}
          <Link href="/sign-in" className="text-primary hover:underline">
            Sign in
          </Link>
        </span>
      }
    />
  );
}
