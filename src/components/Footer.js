import { FaInstagram, FaSoundcloud, FaYoutube } from "react-icons/fa";
import { SiDiscogs } from "react-icons/si";
import { useState } from "react";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Center } from "@astryxdesign/core/Center";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Banner } from "@astryxdesign/core/Banner";

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/3k.recordshop/", icon: FaInstagram },
  { label: "SoundCloud", href: "https://on.soundcloud.com/7yAUOmSgqY14QZQgHI", icon: FaSoundcloud },
  { label: "YouTube", href: "https://www.youtube.com/@3k.recordshop", icon: FaYoutube },
  { label: "Discogs store", href: "https://www.discogs.com/seller/3k.recordshop/profile", icon: SiDiscogs },
];

export default function Footer() {
  const [modal, setModal] = useState(null); // null | "email" | "issue"
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null); // null | "loading" | "success" | "error"

  const openModal = (type) => {
    setModal(type);
    setForm({ name: "", email: "", message: "" });
    setStatus(null);
  };

  const closeModal = () => {
    setModal(null);
    setStatus(null);
  };

  // Unchanged: same request to /api/send-contact-email.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/send-contact-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type: modal }),
      });
      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    // as="footer": keeps the page's footer landmark for screen readers.
    // bg-page: the theme's page color, also on pages not yet migrated.
    <VStack as="footer" gap={0} paddingBlock={8} paddingInline={6} className="bg-page">
      {/* Centers the footer content at the same max width as the pages */}
      <Center axis="horizontal">
        <VStack gap={6} width="100%" maxWidth={1152}>
          <Divider />

          <Grid columns={{ minWidth: 200, max: 3 }} gap={8}>
            {/* Brand */}
            <VStack gap={2}>
              <Heading level={2}>3K Records</Heading>
              <Text color="secondary">Electronic music vinyl records.</Text>
            </VStack>

            {/* Contact Us: each opens the contact form */}
            <VStack gap={3} hAlign="start">
              <Heading level={3}>Contact us</Heading>
              <Link color="secondary" onClick={() => openModal("issue")}>
                Report an issue
              </Link>
              <Link color="secondary" onClick={() => openModal("email")}>
                Email
              </Link>
            </VStack>

            {/* Connect: social icons, open in a new tab */}
            <VStack gap={3} hAlign="start">
              <Heading level={3}>Connect</Heading>
              <HStack gap={1}>
                {SOCIAL_LINKS.map((social) => (
                  <IconButton
                    key={social.label}
                    label={social.label}
                    tooltip={social.label}
                    variant="ghost"
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<Icon icon={social.icon} />}
                  />
                ))}
              </HStack>
            </VStack>
          </Grid>

          <Divider />
          <Text type="supporting" color="secondary" justify="center" display="block">
            &copy; {new Date().getFullYear()} 3K Record Shop. All rights reserved.
          </Text>
        </VStack>
      </Center>

      {/* Contact / Issue form, in an Astryx Dialog.
          purpose="form": clicking outside doesn't close it and lose the typing. */}
      <Dialog
        isOpen={modal !== null}
        onOpenChange={(isOpen) => !isOpen && closeModal()}
        purpose="form"
        width={460}
      >
        <DialogHeader
          title={modal === "issue" ? "Report an issue" : "Email us"}
          onOpenChange={(isOpen) => !isOpen && closeModal()}
        />
        {status === "success" ? (
          <VStack gap={4} padding={4} hAlign="center">
            <Text weight="semibold">Message sent!</Text>
            <Text color="secondary">We&apos;ll get back to you as soon as possible.</Text>
            <Button label="Close" variant="primary" onClick={closeModal} />
          </VStack>
        ) : (
          <form onSubmit={handleSubmit}>
            <VStack gap={4} padding={4}>
              <TextInput
                label="Name"
                isRequired
                required
                autoComplete="name"
                value={form.name}
                onChange={(value) => setForm({ ...form, name: value })}
              />
              <TextInput
                label="Email"
                type="email"
                isRequired
                required
                autoComplete="email"
                value={form.email}
                onChange={(value) => setForm({ ...form, email: value })}
              />
              <TextArea
                label="Message"
                rows={5}
                isRequired
                required
                value={form.message}
                onChange={(value) => setForm({ ...form, message: value })}
              />

              {status === "error" && (
                <Banner status="error" title="Something went wrong. Please try again." />
              )}

              <HStack gap={2} hAlign="end">
                <Button label="Cancel" onClick={closeModal} />
                <Button
                  type="submit"
                  label={status === "loading" ? "Sending..." : "Send"}
                  variant="primary"
                  isLoading={status === "loading"}
                />
              </HStack>
            </VStack>
          </form>
        )}
      </Dialog>
    </VStack>
  );
}
