import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { supabase } from "../../../lib/supabaseClient";
import AuthCard from "@/components/AuthCard";
import { VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Banner } from "@astryxdesign/core/Banner";

export default function ResetPassword() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    // Supabase sets the session from the URL hash automatically.
    // We poll briefly to confirm the session is active before allowing the form.
    let attempts = 0;
    const check = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setSessionReady(true);
      } else if (attempts < 5) {
        attempts++;
        setTimeout(check, 600);
      } else {
        setError(
          "This reset link is invalid or has expired. Please request a new one.",
        );
      }
    };
    check();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setDone(true);
      // Sign out so user logs in fresh with new password
      await supabase.auth.signOut();
    }
  };

  return (
    <AuthCard title="Set new password">
      {done ? (
        <VStack gap={4}>
          <Banner
            status="success"
            title="Password updated"
            description="You can now sign in with your new password."
          />
          <Button label="Sign in" variant="primary" size="lg" width="100%" href="/login" />
        </VStack>
      ) : error && !sessionReady ? (
        <VStack gap={4}>
          <Banner status="error" title={error} />
          <Button label="Request a new link" size="lg" width="100%" href="/forgot-password" />
        </VStack>
      ) : !sessionReady ? (
        <Text color="secondary" display="block" justify="center">
          Verifying link...
        </Text>
      ) : (
        <form onSubmit={handleSubmit}>
          <VStack gap={4}>
            {error && <Banner status="error" title={error} />}

            <TextInput
              label="New password"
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
              label={loading ? "Updating..." : "Update password"}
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
