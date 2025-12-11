import { useState, useCallback, useMemo } from "react";
import { z } from "zod";
import { ValidationResult, validateData } from "../lib/validation";

export interface FormErrors {
  [key: string]: string[];
}

export interface UseValidationOptions<T> {
  schema: z.ZodSchema<T>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceMs?: number;
}

export interface UseValidationReturn<T> {
  errors: FormErrors;
  isValid: boolean;
  validate: (data: unknown) => ValidationResult<T>;
  validateField: (field: string, value: unknown) => string[];
  clearErrors: () => void;
  clearFieldError: (field: string) => void;
  setFieldError: (field: string, errors: string[]) => void;
  hasError: (field: string) => boolean;
  getFieldError: (field: string) => string | undefined;
}

export function useValidation<T>(
  options: UseValidationOptions<T>,
): UseValidationReturn<T> {
  const [errors, setErrors] = useState<FormErrors>({});

  const isValid = useMemo(() => {
    return (
      Object.keys(errors).length === 0 ||
      Object.values(errors).every((fieldErrors) => fieldErrors.length === 0)
    );
  }, [errors]);

  const validate = useCallback(
    (data: unknown): ValidationResult<T> => {
      const result = validateData(options.schema, data);

      if (!result.success && result.errors) {
        const newErrors: FormErrors = {};
        result.errors.forEach((error) => {
          const [field, ...messageParts] = error.split(": ");
          const message = messageParts.join(": ");
          if (!newErrors[field]) {
            newErrors[field] = [];
          }
          newErrors[field].push(message);
        });
        setErrors(newErrors);
      } else {
        setErrors({});
      }

      return result;
    },
    [options.schema],
  );

  const validateField = useCallback(
    (field: string, value: unknown): string[] => {
      try {
        // Create a partial schema for the specific field
        const fieldSchema = options.schema.pick({ [field]: true } as any);
        const result = validateData(fieldSchema, { [field]: value });

        if (!result.success && result.errors) {
          const fieldErrors = result.errors
            .filter((error) => error.startsWith(`${field}:`))
            .map((error) => error.split(": ")[1]);

          setErrors((prev) => ({
            ...prev,
            [field]: fieldErrors,
          }));

          return fieldErrors;
        } else {
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
          });
          return [];
        }
      } catch (error) {
        // If field doesn't exist in schema, return empty array
        return [];
      }
    },
    [options.schema],
  );

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  }, []);

  const setFieldError = useCallback((field: string, fieldErrors: string[]) => {
    setErrors((prev) => ({
      ...prev,
      [field]: fieldErrors,
    }));
  }, []);

  const hasError = useCallback(
    (field: string): boolean => {
      return errors[field] && errors[field].length > 0;
    },
    [errors],
  );

  const getFieldError = useCallback(
    (field: string): string | undefined => {
      return errors[field] && errors[field].length > 0
        ? errors[field][0]
        : undefined;
    },
    [errors],
  );

  return {
    errors,
    isValid,
    validate,
    validateField,
    clearErrors,
    clearFieldError,
    setFieldError,
    hasError,
    getFieldError,
  };
}

// Custom hook for form validation with real-time feedback
export function useFormValidation<T extends Record<string, any>>(
  schema: z.ZodSchema<T>,
  initialData: T,
) {
  const [data, setData] = useState<T>(initialData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validation = useValidation({ schema });

  const setValue = useCallback(
    (field: keyof T, value: any) => {
      setData((prev) => ({ ...prev, [field]: value }));
      if (touched[field as string]) {
        validation.validateField(field as string, value);
      }
    },
    [touched, validation],
  );

  const setTouched = useCallback(
    (field: keyof T) => {
      setTouched((prev) => ({ ...prev, [field as string]: true }));
      validation.validateField(field as string, data[field]);
    },
    [data, validation],
  );

  const validateAll = useCallback(() => {
    return validation.validate(data);
  }, [data, validation]);

  const reset = useCallback(() => {
    setData(initialData);
    setTouched({});
    validation.clearErrors();
  }, [initialData, validation]);

  return {
    data,
    errors: validation.errors,
    isValid: validation.isValid,
    touched,
    setValue,
    setTouched,
    validateAll,
    reset,
    hasError: validation.hasError,
    getFieldError: validation.getFieldError,
  };
}

// Hook for async validation (useful for server-side validation)
export function useAsyncValidation<T>(
  validateFn: (data: unknown) => Promise<ValidationResult<T>>,
) {
  const [isValidating, setIsValidating] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = useCallback(
    async (data: unknown): Promise<ValidationResult<T>> => {
      setIsValidating(true);
      try {
        const result = await validateFn(data);

        if (!result.success && result.errors) {
          const newErrors: FormErrors = {};
          result.errors.forEach((error) => {
            const [field, ...messageParts] = error.split(": ");
            const message = messageParts.join(": ");
            if (!newErrors[field]) {
              newErrors[field] = [];
            }
            newErrors[field].push(message);
          });
          setErrors(newErrors);
        } else {
          setErrors({});
        }

        return result;
      } finally {
        setIsValidating(false);
      }
    },
    [validateFn],
  );

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  return {
    validate,
    isValidating,
    errors,
    clearErrors,
  };
}

// Hook for validation with debouncing
export function useDebouncedValidation<T>(
  schema: z.ZodSchema<T>,
  delayMs: number = 300,
) {
  const [debouncedErrors, setDebouncedErrors] = useState<FormErrors>({});
  const [isValidating, setIsValidating] = useState(false);

  const validateDebounced = useCallback(
    debounce((data: unknown) => {
      setIsValidating(true);
      const result = validateData(schema, data);

      if (!result.success && result.errors) {
        const newErrors: FormErrors = {};
        result.errors.forEach((error) => {
          const [field, ...messageParts] = error.split(": ");
          const message = messageParts.join(": ");
          if (!newErrors[field]) {
            newErrors[field] = [];
          }
          newErrors[field].push(message);
        });
        setDebouncedErrors(newErrors);
      } else {
        setDebouncedErrors({});
      }
      setIsValidating(false);
    }, delayMs),
    [schema, delayMs],
  );

  return {
    validate: validateDebounced,
    errors: debouncedErrors,
    isValidating,
  };
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
