"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

const OTP_LENGTH = 6;

export function OtpInput({
  value,
  onChange,
  disabled,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, index) => {
    const char = value[index];
    return char && /\d/.test(char) ? char : "";
  });

  const emit = (updated: string[]) =>
    onChange(updated.map((d) => d || " ").join("").trimEnd());

  function paste(index: number, text: string) {
    const clean = text.replace(/\D/g, "");
    if (!clean) return;
    const startIndex = clean.length >= OTP_LENGTH ? 0 : index;
    const pasted = clean.slice(0, OTP_LENGTH - startIndex);
    const updated = [...digits];
    pasted.split("").forEach((digit, offset) => {
      updated[startIndex + offset] = digit;
    });
    emit(updated);
    inputs.current[
      Math.min(startIndex + pasted.length, OTP_LENGTH - 1)
    ]?.focus();
  }

  function update(index: number, next: string) {
    const clean = next.replace(/\D/g, "");
    if (clean.length > 1) {
      paste(index, clean);
      return;
    }

    const updated = [...digits];
    updated[index] = clean;
    emit(updated);
    if (clean && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
  }

  return (
    <div
      className="flex justify-between gap-1.5 sm:gap-2"
      role="group"
      aria-label="Verification code"
    >
      {digits.map((digit, index) => (
        <Input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          id={index === 0 ? id : undefined}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className={cn(
            "border-border bg-background/80 focus-visible:border-primary/60 focus-visible:ring-primary/30 h-12 w-full px-0 text-center text-lg font-semibold shadow-xs dark:bg-input/50",
            ariaInvalid && "border-destructive",
          )}
          value={digit}
          onChange={(event) => update(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" && index > 0) {
              event.preventDefault();
              inputs.current[index - 1]?.focus();
            } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
              event.preventDefault();
              inputs.current[index + 1]?.focus();
            } else if (event.key === "Backspace" && !digit && index > 0) {
              event.preventDefault();
              const updated = [...digits];
              updated[index - 1] = "";
              emit(updated);
              inputs.current[index - 1]?.focus();
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            paste(index, event.clipboardData.getData("text"));
          }}
        />
      ))}
    </div>
  );
}
