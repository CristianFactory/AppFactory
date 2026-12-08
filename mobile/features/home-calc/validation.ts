export type ValidationErrorCode =
  | "required"
  | "invalidNumber"
  | "mustBePositive"
  | "mustBeNonNegative"
  | "mustBeInteger"
  | "openingsExceedArea"
  | "wasteTooHigh";

export interface FieldValidationResult {
  ok: true;
  value: number;
}

export interface FieldValidationError {
  ok: false;
  field: string;
  code: ValidationErrorCode;
}

export function parseNumericInput(
  raw: string,
  field: string,
  options: {
    required?: boolean;
    allowZero?: boolean;
    integer?: boolean;
    max?: number;
    defaultIfEmpty?: number;
  } = {},
): FieldValidationResult | FieldValidationError {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") {
    if (options.defaultIfEmpty !== undefined && !options.required) {
      return { ok: true, value: options.defaultIfEmpty };
    }
    return { ok: false, field, code: "required" };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { ok: false, field, code: "invalidNumber" };
  }

  if (options.allowZero) {
    if (parsed < 0) return { ok: false, field, code: "mustBeNonNegative" };
  } else {
    if (parsed <= 0) return { ok: false, field, code: "mustBePositive" };
  }

  if (options.integer && !Number.isInteger(parsed)) {
    return { ok: false, field, code: "mustBeInteger" };
  }

  if (options.max !== undefined && parsed > options.max) {
    return { ok: false, field, code: "wasteTooHigh" };
  }

  return { ok: true, value: parsed };
}
