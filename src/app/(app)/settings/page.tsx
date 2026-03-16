import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CycleSetting } from "@/components/settings/cycle-setting";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [profileRes, householdRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase.from("households").select("*").limit(1).single(),
  ]);

  const profile = profileRes.data;
  const household = householdRes.data;

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground text-base font-semibold">
            Billing Cycle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CycleSetting currentDay={household?.cycle_start_day ?? 1} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-foreground text-base font-semibold">
            Your Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <dt className="text-muted-foreground">Display Name</dt>
              <dd className="font-medium">{profile?.display_name ?? "—"}</dd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium">{user?.email ?? "—"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-foreground text-base font-semibold">
            Household
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <dt className="text-muted-foreground">Name</dt>
              <dd className="font-medium">{household?.name ?? "—"}</dd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <dt className="text-muted-foreground">Currency</dt>
              <dd className="font-medium">{household?.currency ?? "PKR"}</dd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <dt className="text-muted-foreground">Members</dt>
              <dd className="font-medium">2 (private household)</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-foreground text-base font-semibold">
            About
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Hearth v0.1.0 &mdash; A private household bookkeeping app.
            <br />
            Built with Next.js, Supabase, and Tailwind CSS.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
