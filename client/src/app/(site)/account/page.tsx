import type { Metadata } from "next";
import AccountSettings from "@/components/auth/AccountSettings";
import RequireAuth from "@/components/auth/RequireAuth";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "My Account" };

export default function AccountPage() {
  return (
    <>
      <PageHeader title="My Account" />
      <Container className="py-12">
        <RequireAuth>
          <AccountSettings />
        </RequireAuth>
      </Container>
    </>
  );
}
