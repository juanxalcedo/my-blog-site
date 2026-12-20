import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import AuthCard from "@/components/AuthCard";
import { VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Banner } from "@astryxdesign/core/Banner";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${BASE_URL}/auth/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSubmitted(true);
    }
  };

  return (
    <AuthCard
      title="Reset password"
      description={submitted ? undefined : "Enter your email and we'll send you a reset link."}
      footer={
        <Link href="/login" color="primary" weight="semibold">
          Back to sign in
        </Link>
      }
    >
      {submitted ? (
        <Banner
          status="success"
          title="Check your email"
          description="We've sent you a password reset link. It may take a minute to arrive."
        />
      ) : (
        <form onSubmit={handleSubmit}>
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

            <Button
              type="submit"
              label={loading ? "Sending..." : "Send reset link"}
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
