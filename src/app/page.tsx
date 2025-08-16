"use client";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardingSchema, ServicesEnum } from "@/lib/schema";
import styles from "./styles.module.css";
import { useSearchParams } from "next/navigation";

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

const ALL_SERVICES: ServicesEnum[] = ["UI/UX", "Branding", "Web Dev", "Mobile App"];

export default function Page() {
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<OnboardingFormValues | null>(null);

  const queryService = useMemo(() => {
    const s = searchParams.get("service");
    if (!s) return undefined;
    try {
      const decoded = decodeURIComponent(s) as ServicesEnum;
      return ALL_SERVICES.includes(decoded) ? decoded : undefined;
    } catch {
      return undefined;
    }
  }, [searchParams]);

  const {
  register,
  handleSubmit,
  formState: { errors, isSubmitting },
  setValue,
  getValues,        // 👈 add this
} = useForm<OnboardingFormValues>({

    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      fullName: "",
      email: "",
      companyName: "",
      services: [],
      budgetUsd: undefined,
      projectStartDate: "",
      acceptTerms: false,
    },
  });

useEffect(() => {
  if (queryService) {
    const prev = getValues("services") || []; // current form value
    if (!prev.includes(queryService)) {
      setValue("services", [...prev, queryService], { shouldValidate: true });
    }
  }
}, [queryService, getValues, setValue]);

  const onSubmit = async (values: OnboardingFormValues) => {
    setServerError(null);
    try {
      const res = await fetch(process.env.NEXT_PUBLIC_ONBOARD_URL as string, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed with ${res.status}`);
      }
      setSuccess(values);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      setServerError(msg);
    }
  };

  return (
    <main>
      <h1 className={styles.h1}>Client Onboarding</h1>

      {serverError && (
        <div role="alert" className={styles.alertError}>
          <strong>Submission failed:</strong> {serverError}
        </div>
      )}

      {success && (
        <div role="status" className={styles.alertSuccess}>
          <strong>Success!</strong> We received your request. Summary:
          <ul>
            <li><b>Name:</b> {success.fullName}</li>
            <li><b>Email:</b> {success.email}</li>
            <li><b>Company:</b> {success.companyName}</li>
            <li><b>Services:</b> {success.services.join(", ")}</li>
            {"budgetUsd" in success && typeof success.budgetUsd === "number" && (
              <li><b>Budget (USD):</b> {success.budgetUsd.toLocaleString()}</li>
            )}
            <li><b>Start:</b> {success.projectStartDate}</li>
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className={styles.form}>
        {/* Full name */}
        <div className={styles.field}>
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" type="text" autoComplete="name" {...register("fullName")} aria-invalid={!!errors.fullName} />
          {errors.fullName && <p className={styles.errorText}>{errors.fullName.message}</p>}
        </div>

        {/* Email */}
        <div className={styles.field}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} />
          {errors.email && <p className={styles.errorText}>{errors.email.message}</p>}
        </div>

        {/* Company name */}
        <div className={styles.field}>
          <label htmlFor="companyName">Company name</label>
          <input id="companyName" type="text" {...register("companyName")} aria-invalid={!!errors.companyName} />
          {errors.companyName && <p className={styles.errorText}>{errors.companyName.message}</p>}
        </div>

        {/* Services */}
        <fieldset className={styles.field}>
          <legend>Services interested in</legend>
          <div className={styles.checkboxGroup}>
            {ALL_SERVICES.map((svc) => (
              <label key={svc} className={styles.checkboxItem}>
                <input type="checkbox" value={svc} {...register("services")} /> {svc}
              </label>
            ))}
          </div>
          {errors.services && <p className={styles.errorText}>{errors.services.message as string}</p>}
        </fieldset>

        {/* Budget */}
        <div className={styles.field}>
          <label htmlFor="budgetUsd">
            Budget (USD) <span className={styles.muted}>(optional)</span>
          </label>
          <input id="budgetUsd" type="number" inputMode="numeric" {...register("budgetUsd", { valueAsNumber: true })} aria-invalid={!!errors.budgetUsd} />
          {errors.budgetUsd && <p className={styles.errorText}>{errors.budgetUsd.message}</p>}
        </div>

        {/* Start date */}
        <div className={styles.field}>
          <label htmlFor="projectStartDate">Project start date</label>
          <input
            id="projectStartDate"
            type="date"
            {...register("projectStartDate")}
            min={new Date().toISOString().slice(0, 10)}
            aria-invalid={!!errors.projectStartDate}
          />
          {errors.projectStartDate && <p className={styles.errorText}>{errors.projectStartDate.message}</p>}
        </div>

        {/* Accept terms */}
        <div className={styles.fieldRow}>
          <label className={styles.checkboxItem}>
            <input type="checkbox" {...register("acceptTerms")} /> I accept the terms
          </label>
          {errors.acceptTerms && <p className={styles.errorText}>{errors.acceptTerms.message}</p>}
        </div>

        <button type="submit" className={styles.button} disabled={isSubmitting}>
          {isSubmitting ? "Submitting…" : "Submit"}
        </button>
      </form>
    </main>
  );
}
