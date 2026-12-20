import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import AuthCard from "@/components/AuthCard";
import { VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Banner } from "@astryxdesign/core/Banner";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/confirm`,
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
    } else {
      setSuccess(true);
    }
  };

  return (
    <AuthCard
      title="Create account"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" color="primary" weight="semibold">
            Sign in
          </Link>
        </>
      }
    >
      {success ? (
        <Banner
          status="success"
          title="Almost there!"
          description="Check your email and click the confirmation link to activate your account."
        />
      ) : (
        <form onSubmit={handleSignup}>
          <VStack gap={4}>
            {error && <Banner status="error" title={error} />}

            <TextInput
              label="Email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={setEmail}
            />
            <TextInput
              label="Password"
              description="At least 6 characters."
              type="password"
              required
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={setPassword}
            />
            <TextInput
              label="Confirm password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirm}
              onChange={setConfirm}
            />

            <Button
              type="submit"
              label={loading ? "Creating account…" : "Create account"}
              variant="primary"
              size="lg"
              width="100%"
              isLoading={loading}
            />
          </VStack>
        </form>
      )}
    </AuthCard>
  );
}
