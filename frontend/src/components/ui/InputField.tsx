import React, { forwardRef, useState } from 'react';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string | null;
  helperText?: string;
  rightElement?: React.ReactNode;
  leftIcon?: React.ReactNode;
  isPassword?: boolean;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  error = '',
  helperText,
  rightElement,
  leftIcon,
  isPassword = false,
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || name;
  const [showPassword, setShowPassword] = useState(false);

  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const renderRightElement = rightElement ? (
    rightElement
  ) : isPassword ? (
    <button
      type="button"
      tabIndex={0}
      onClick={() => setShowPassword(!showPassword)}
      className="text-xs font-bold text-accent hover:text-accent px-2 py-1 rounded transition-colors cursor-pointer"
    >
      {showPassword ? 'Ocultar' : 'Mostrar'}
    </button>
  ) : null;

  return (
    <div className={`mb-1 sm:mb-1.5 text-left ${className}`}>
      <label htmlFor={inputId} className="form-label-standard">
        {label} {required && <span className="text-danger-text">*</span>}
      </label>

      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9C8F84]">
            {leftIcon}
          </div>
        )}

        <input
          id={inputId}
          ref={ref}
          name={name}
          type={effectiveType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`w-full min-h-[48px] py-3 rounded-xl border text-sm transition-all duration-150 outline-none text-ink placeholder:text-ink-faint ${
            leftIcon ? 'pl-10' : 'pl-4'
          } ${renderRightElement ? 'pr-12' : 'pr-4'} ${
            error
              ? 'border-red-500 bg-surface focus:border-red-500 focus:ring-2 focus:ring-red-200'
              : 'border-line-strong bg-surface focus:border-accent focus:ring-2 focus:ring-accent/20'
          }`}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />

        {renderRightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3.5">
            {renderRightElement}
          </div>
        )}
      </div>

      {/* Slot de error / ayuda de altura fija para prevenir saltos de layout en el formulario */}
      <div className="min-h-[1.25rem] mt-1">
        {error ? (
          <p id={`${inputId}-error`} className="text-danger-text text-xs font-medium leading-tight">
            {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="text-ink-muted text-xs leading-tight">
            {helperText}
          </p>
        ) : null}
      </div>
    </div>
  );
});

InputField.displayName = 'InputField';

export default InputField;
