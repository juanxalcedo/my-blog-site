// src/pages/login.js
import { useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../../lib/supabaseClient";
import AuthCard from "@/components/AuthCard";
import { VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Banner } from "@astryxdesign/core/Banner";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      setError(null);
      const isAdmin = data?.user?.user_metadata?.is_admin === true;
      router.push(isAdmin ? "/admin" : "/");
    }
  };

  return (
    <AuthCard
      title="Sign in"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" color="primary" weight="semibold">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin}>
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
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={setPassword}
          />

          <Button type="submit" label="Sign in" variant="primary" size="lg" width="100%" />
          <Text type="supporting" display="block" justify="center">
            <Link href="/forgot-password" color="secondary">
              Forgot password?
            </Link>
          </Text>
        </VStack>
      </form>
    </AuthCard>
  );
}
