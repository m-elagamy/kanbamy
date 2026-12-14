import { useCallback, useEffect, useRef, useState } from "react";

type UseFormControlProps<T> = {
  initialState: T;
  onFieldChange?: (field: keyof T) => void;
  delay?: number;
};

const useFormValues = <T extends Record<string, unknown>>({
  initialState,
  onFieldChange,
  delay = 300,
}: UseFormControlProps<T>) => {
  const [formValues, setFormValues] = useState<T>(initialState);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onFieldChangeRef = useRef(onFieldChange);

  useEffect(() => {
    onFieldChangeRef.current = onFieldChange;
  }, [onFieldChange]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleOnChange = useCallback(
    (field: keyof T, value: string) => {
      onFieldChangeRef.current?.(field);

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setFormValues((prev) => ({
          ...prev,
          [field]: value.trim(),
        }));
      }, delay);
    },
    [delay],
  );

  return {
    formValues,
    handleOnChange,
  };
};

export default useFormValues;
