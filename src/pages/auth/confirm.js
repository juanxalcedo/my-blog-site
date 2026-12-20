import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../../../lib/supabaseClient";
import { FiCheckCircle } from "react-icons/fi";
import AuthCard from "@/components/AuthCard";
import { VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";

export default function AuthConfirm() {
  const router = useRouter();
  const [status, setStatus] = useState("verifying"); // verifying | success | error

  useEffect(() => {
    // Supabase automatically processes the hash tokens on page load.
    // We just need to check if a session was established.
    const check = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (session) {
        setStatus("success");
      } else if (error) {
        setStatus("error");
      } else {
        // Give the client a moment to process the hash
        setTimeout(async () => {
          const {
            data: { session: retrySession },
          } = await supabase.auth.getSession();
          setStatus(retrySession ? "success" : "error");
        }, 1000);
      }
    };

    check();
  }, []);

  return (
    <AuthCard>
      <VStack gap={4} hAlign="center">
        {status === "verifying" && (
          <Text color="secondary" display="block" justify="center">
            Verifying your email…
          </Text>
        )}

        {status === "success" && (
          <>
            <Icon icon={FiCheckCircle} size="lg" color="accent" />
            <Heading level={1} justify="center">
              Email confirmed
            </Heading>
            <Text color="secondary" display="block" justify="center">
              Your account is active. Welcome to 3K Records.
            </Text>
            <Button label="Browse the shop" variant="primary" size="lg" href="/shop" />
          </>
        )}

        {status === "error" && (
          <>
            <Heading level={1} justify="center">
              Link expired
            </Heading>
            <Text color="secondary" display="block" justify="center">
              This confirmation link has expired or already been used. Please sign up again or
              contact support.
            </Text>
            <Button label="Back to sign up" variant="primary" size="lg" href="/signup" />
          </>
        )}
      </VStack>
    </AuthCard>
  );
}
