import RecruiterResetPasswordForm from "./reset-password-form";

export default async function RecruiterResetPasswordPage({
  searchParams,
}: PageProps<"/recruiter/reset-password">) {
  const params = await searchParams;

  return (
    <RecruiterResetPasswordForm
      email={typeof params.email === "string" ? params.email : ""}
      token={typeof params.token === "string" ? params.token : ""}
    />
  );
}
