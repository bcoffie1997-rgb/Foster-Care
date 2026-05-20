import Link from "next/link";
import { AuthPanel } from "../auth-panel";

export default function SignInPage() {
  return (
    <AuthPanel
      title="Welcome back"
      subtitle="Enter your email and we'll send you a link to sign in. No password needed."
      cta="Send magic link"
      bottom={
        <span>
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-primary hover:underline">
            Get started free
          </Link>
        </span>
      }
    />
  );
}
