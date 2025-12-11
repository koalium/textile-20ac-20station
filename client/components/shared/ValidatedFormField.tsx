import React from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Alert, AlertDescription } from "../ui/alert";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

interface BaseFieldProps {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  helpText?: string;
  className?: string;
  disabled?: boolean;
  onBlur?: () => void;
}

interface ValidatedInputProps extends BaseFieldProps {
  type?: "text" | "number" | "email" | "password" | "tel" | "url";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  validation?: "success" | "warning" | "error";
}

interface ValidatedTextareaProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}

interface ValidatedSelectProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
}

interface FieldGroupProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
}

// Base Field Wrapper Component
function FieldWrapper({
  label,
  name,
  error,
  required,
  helpText,
  className,
  children,
  validation,
}: BaseFieldProps & {
  children: React.ReactNode;
  validation?: "success" | "warning" | "error";
}) {
  const hasError = !!error;
  const validationState = error ? "error" : validation;

  return (
    <div className={cn("space-y-2", className)}>
      <Label
        htmlFor={name}
        className={cn(
          "text-sm font-medium",
          required && "after:content-['*'] after:ml-0.5 after:text-red-500",
          hasError && "text-red-600",
          validationState === "success" && "text-green-600",
          validationState === "warning" && "text-yellow-600",
        )}
      >
        {label}
      </Label>

      <div className="relative">
        {children}

        {/* Validation Icon */}
        {validationState && !hasError && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {validationState === "success" && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
            {validationState === "warning" && (
              <Info className="w-4 h-4 text-yellow-500" />
            )}
          </div>
        )}
      </div>

      {/* Error Message */}
      {hasError && (
        <Alert variant="destructive" className="py-2">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}

      {/* Help Text */}
      {helpText && !hasError && (
        <p className="text-sm text-gray-600">{helpText}</p>
      )}
    </div>
  );
}

// Validated Input Component
export function ValidatedInput({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  required,
  helpText,
  className,
  disabled,
  onBlur,
  min,
  max,
  step,
  unit,
  validation,
}: ValidatedInputProps) {
  const hasError = !!error;

  return (
    <FieldWrapper
      label={label}
      name={name}
      error={error}
      required={required}
      helpText={helpText}
      className={className}
      validation={validation}
    >
      <div className="relative">
        <Input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          className={cn(
            hasError &&
              "border-red-500 focus:border-red-500 focus:ring-red-500",
            validation === "success" &&
              "border-green-500 focus:border-green-500 focus:ring-green-500",
            validation === "warning" &&
              "border-yellow-500 focus:border-yellow-500 focus:ring-yellow-500",
            unit && "pr-12",
          )}
        />
        {unit && (
          <Badge
            variant="outline"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs"
          >
            {unit}
          </Badge>
        )}
      </div>
    </FieldWrapper>
  );
}

// Validated Textarea Component
export function ValidatedTextarea({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  required,
  helpText,
  className,
  disabled,
  onBlur,
  rows = 3,
  maxLength,
}: ValidatedTextareaProps) {
  const hasError = !!error;
  const characterCount = value.length;

  return (
    <FieldWrapper
      label={label}
      name={name}
      error={error}
      required={required}
      helpText={helpText}
      className={className}
    >
      <div className="space-y-1">
        <Textarea
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          maxLength={maxLength}
          className={cn(
            hasError &&
              "border-red-500 focus:border-red-500 focus:ring-red-500",
          )}
        />
        {maxLength && (
          <div className="flex justify-end">
            <span
              className={cn(
                "text-xs",
                characterCount > maxLength * 0.9
                  ? "text-red-500"
                  : "text-gray-500",
              )}
            >
              {characterCount}/{maxLength}
            </span>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}

// Validated Select Component
export function ValidatedSelect({
  label,
  name,
  value,
  onChange,
  error,
  placeholder = "Select an option...",
  required,
  helpText,
  className,
  disabled,
  onBlur,
  options,
}: ValidatedSelectProps) {
  const hasError = !!error;

  return (
    <FieldWrapper
      label={label}
      name={name}
      error={error}
      required={required}
      helpText={helpText}
      className={className}
    >
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          className={cn(
            hasError &&
              "border-red-500 focus:border-red-500 focus:ring-red-500",
          )}
          onBlur={onBlur}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldWrapper>
  );
}

// Field Group Component for organizing related fields
export function FieldGroup({
  children,
  title,
  description,
  className,
}: FieldGroupProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {title && (
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {description && (
            <p className="text-sm text-gray-600">{description}</p>
          )}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  );
}

// Validation Summary Component
interface ValidationSummaryProps {
  errors: Record<string, string[]>;
  className?: string;
}

export function ValidationSummary({
  errors,
  className,
}: ValidationSummaryProps) {
  const errorEntries = Object.entries(errors).filter(
    ([_, errs]) => errs.length > 0,
  );

  if (errorEntries.length === 0) return null;

  return (
    <Alert variant="destructive" className={cn("mb-6", className)}>
      <AlertCircle className="w-4 h-4" />
      <AlertDescription>
        <div className="space-y-1">
          <p className="font-medium">Please fix the following errors:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            {errorEntries.map(([field, fieldErrors]) =>
              fieldErrors.map((error, index) => (
                <li key={`${field}-${index}`}>
                  <span className="font-medium">{field}:</span> {error}
                </li>
              )),
            )}
          </ul>
        </div>
      </AlertDescription>
    </Alert>
  );
}

// Form Section with validation status
interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  isValid?: boolean;
  isComplete?: boolean;
  className?: string;
}

export function FormSection({
  title,
  description,
  children,
  isValid,
  isComplete,
  className,
}: FormSectionProps) {
  return (
    <div className={cn("border rounded-lg p-6 space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {description && (
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isComplete && (
            <Badge
              variant="outline"
              className="text-green-600 border-green-600"
            >
              Complete
            </Badge>
          )}
          {isValid !== undefined && (
            <Badge
              variant={isValid ? "outline" : "destructive"}
              className={isValid ? "text-green-600 border-green-600" : ""}
            >
              {isValid ? "Valid" : "Errors"}
            </Badge>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
