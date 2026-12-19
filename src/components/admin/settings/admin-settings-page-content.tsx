"use client";

import Image from "@/components/ui/smart-image";
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";

import {
  changeAdminPassword,
  getAdminProfile,
  updateAdminProfile,
  type AdminProfileUser,
} from "@/lib/api/admin-settings-api";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

type ProfileForm = {
  name: string;
  username: string;
  email: string;
  phone: string;
  photo: File | null;
};

const initialForm: ProfileForm = {
  name: "",
  username: "",
  email: "",
  phone: "",
  photo: null,
};

export function AdminSettingsPageContent() {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [profile, setProfile] = useState<AdminProfileUser | null>(null);
  const [form, setForm] = useState<ProfileForm>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    password: "",
    confirmPassword: "",
  });

  const [changingPassword, setChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const response = await getAdminProfile(token);
      const user = response.data.user;

      setProfile(user);
      setForm({
        name: user.name ?? "",
        username: user.username ?? "",
        email: user.email ?? "",
        phone: user.phone ?? "",
        photo: null,
      });
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : "Could not load profile");
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  const updateForm = <K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdateProfile = async () => {
    if (!token) return showToast("Please login again");
    if (!form.name.trim()) return showToast("Name is required");
    if (!form.username.trim()) return showToast("Username is required");
    if (!form.email.trim()) return showToast("Email is required");

    try {
      setSaving(true);

      const response = await updateAdminProfile(token, {
        name: form.name,
        username: form.username,
        email: form.email,
        phone: form.phone,
        photo: form.photo,
      });

      showToast(response.data.message || "Profile updated successfully");
      await fetchProfile();
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!token) return showToast("Please login again");
    if (!profile?.email) return showToast("Admin email not found");
    if (!passwordForm.password.trim()) return showToast("Please enter a new password");
    if (passwordForm.password.length < 8) return showToast("Password should be at least 8 characters");
    if (passwordForm.password !== passwordForm.confirmPassword) {
      return showToast("Passwords do not match");
    }

    try {
      setChangingPassword(true);

      const response = await changeAdminPassword(token, {
        email: profile.email,
        password: passwordForm.password,
        confirmPassword: passwordForm.confirmPassword,
      });

      showToast(response.data.message || "Password updated successfully");

      setPasswordForm({
        password: "",
        confirmPassword: "",
      });

      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : "Could not update password");
    } finally {
      setChangingPassword(false);
    }
  };

  const previewImage = form.photo
    ? URL.createObjectURL(form.photo)
    : profile?.avatar;

  return (
    <div className="space-y-6 pb-10">
      <section className="flex flex-col justify-between gap-5 rounded-4xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-6 backdrop-blur-xl lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Settings
          </p>

          <h1 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
            Admin Settings
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-white/55">
            Manage your profile, security details, and account preferences.
          </p>
        </div>

        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <Settings className="h-6 w-6" />
        </div>
      </section>

      {loading ? (
        <section className="rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 p-10 backdrop-blur-xl">
          <div className="flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-slate-500 dark:text-white/45">Loading admin profile...</p>
          </div>
        </section>
      ) : profile ? (
        <>
          <section className="overflow-visible rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
            <div className="border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                Account Details
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
                Update your admin profile information.
              </p>
            </div>

            <div className="p-6">
              <div className="grid gap-6 xl:grid-cols-[22rem_1fr]">
                <aside className="rounded-4xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-6 text-center">
                  <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-4xl border border-primary/30 bg-primary/10 text-3xl font-bold text-primary">
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={form.name || "Admin profile"}
                        fill
                        sizes="128px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        {(form.name || "A").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <label className="mx-auto mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white">
                    <ImagePlus className="h-4 w-4" />
                    Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) =>
                        updateForm("photo", event.target.files?.[0] ?? null)
                      }
                    />
                  </label>

                  <h3 className="mt-5 font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                    {profile.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500 dark:text-white/45">{profile.email}</p>

                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {profile.roles}
                  </div>

                  <div className="mt-6 grid gap-3 text-left">
                    <MiniInfo icon={CheckCircle2} label="Status" value={profile.status} />
                    <MiniInfo icon={CalendarDays} label="Joined" value={profile.created_at_formatted} />
                  </div>
                </aside>

                <div className="rounded-4xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Full Name" value={form.name} onChange={(value) => updateForm("name", value)} icon={User} />
                    <Field label="Username" value={form.username} onChange={(value) => updateForm("username", value)} icon={User} />
                    <Field label="Email Address" value={form.email} onChange={(value) => updateForm("email", value)} icon={Mail} type="email" />
                    <Field label="Phone Number" value={form.phone} onChange={(value) => updateForm("phone", value)} icon={Phone} />
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleUpdateProfile()}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-visible rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
            <div className="border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <KeyRound className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                    Security
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
                    Update your admin account password.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <PasswordField
                  label="New Password"
                  value={passwordForm.password}
                  visible={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  onChange={(value) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      password: value,
                    }))
                  }
                />

                <PasswordField
                  label="Confirm Password"
                  value={passwordForm.confirmPassword}
                  visible={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((prev) => !prev)}
                  onChange={(value) =>
                    setPasswordForm((prev) => ({
                      ...prev,
                      confirmPassword: value,
                    }))
                  }
                />
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  disabled={changingPassword}
                  onClick={() => void handleChangePassword()}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                >
                  {changingPassword ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <LockKeyhole className="h-4 w-4" />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ElementType;
  type?: string;
};

function Field({ label, value, onChange, icon: Icon, type = "text" }: FieldProps) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-600 dark:text-white/65">{label}</label>

      <div className="relative mt-2">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 pl-11 pr-4 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
        />
      </div>
    </div>
  );
}

type PasswordFieldProps = {
  label: string;
  value: string;
  visible: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
};

function PasswordField({
  label,
  value,
  visible,
  onToggle,
  onChange,
}: PasswordFieldProps) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-600 dark:text-white/65">{label}</label>

      <div className="relative mt-2">
        <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 pl-11 pr-12 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-white/45 transition-colors hover:text-slate-950 dark:hover:text-white"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

type MiniInfoProps = {
  icon: React.ElementType;
  label: string;
  value: string;
};

function MiniInfo({ icon: Icon, label, value }: MiniInfoProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-3">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-400 dark:text-white/35">{label}</p>
        <p title={value} className="mt-1 truncate text-sm font-semibold text-slate-950 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}
