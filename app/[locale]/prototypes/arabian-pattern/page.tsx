import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Homepage } from "@/components/homepage/Homepage";
import { isLocale } from "@/lib/i18n/config";
import { PatternPicker } from "./pattern-picker";

export default async function ArabianPatternPage({ params }: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();

  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const homepage = <Homepage locale={locale} />;
  return (
    <Suspense fallback={homepage}>
      <PatternPicker>{homepage}</PatternPicker>
    </Suspense>
  );
}
