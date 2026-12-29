import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Eye, EyeOff, X, Search, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const inputVariants = cva(
  "flex w-full rounded-md border bg-background text-foreground ring-offset-background transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
  {
    variants: {
      variant: {
        default: "border-input",
        ghost: "border-transparent bg-muted/50 focus-visible:bg-background",
        outline: "border-2 border-input focus-visible:border-primary",
        filled:
          "border-transparent bg-muted focus-visible:bg-background focus-visible:border-input",
        success: "border-success/50 bg-success/5 focus-visible:ring-success",
        error: "border-destructive/50 bg-destructive/5 focus-visible:ring-destructive",
        warning: "border-warning/50 bg-warning/5 focus-visible:ring-warning",
      },
      inputSize: {
        sm: "h-8 px-2.5 py-1 text-base max-md:min-h-11 md:text-xs",
        default: "h-10 px-3 py-2 text-base max-md:min-h-11 md:text-sm",
        lg: "h-12 px-4 py-3 text-base",
        xl: "h-14 px-5 py-4 text-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      inputSize: "default",
    },
  }
);

export interface InputProps
  extends Omit<React.ComponentProps<"input">, "size">, VariantProps<typeof inputVariants> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  showPasswordToggle?: boolean;
  status?: "success" | "error" | "warning";
  statusMessage?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      variant,
      inputSize,
      leftIcon,
      rightIcon,
      clearable,
      onClear,
      showPasswordToggle,
      status,
      statusMessage,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState(String(value ?? defaultValue ?? ""));
    const localRef = React.useRef<HTMLInputElement | null>(null);

    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(String(value));
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInternalValue(e.target.value);
      onChange?.(e);
    };

    const handleClear = () => {
      setInternalValue("");
      // Sem `value` a tela nao controla o campo: esvaziar o estado nao basta,
      // o DOM continua com o texto digitado.
      if (value === undefined && localRef.current) {
        localRef.current.value = "";
        onChange?.({
          target: localRef.current,
          currentTarget: localRef.current,
        } as React.ChangeEvent<HTMLInputElement>);
      }
      onClear?.();
    };

    const assignRefs = (node: HTMLInputElement | null) => {
      localRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
    };

    const inputType = type === "password" && showPassword ? "text" : type;

    const getStatusVariant = () => {
      if (status === "success") return "success";
      if (status === "error") return "error";
      if (status === "warning") return "warning";
      return variant;
    };

    const StatusIcon = () => {
      if (status === "success") return <CheckCircle className="text-success h-4 w-4" />;
      if (status === "error") return <AlertCircle className="text-destructive h-4 w-4" />;
      if (status === "warning") return <AlertCircle className="text-warning h-4 w-4" />;
      return null;
    };

    const hasRightContent = rightIcon || clearable || showPasswordToggle || status;

    return (
      <div className="relative w-full">
        <div className="relative">
          {leftIcon && (
            <div className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2">
              {leftIcon}
            </div>
          )}
          <input
            type={inputType}
            {...props}
            className={cn(
              inputVariants({ variant: getStatusVariant(), inputSize }),
              leftIcon && "pl-10",
              hasRightContent && "pr-10",
              className
            )}
            ref={assignRefs}
            value={value}
            // Sem `value` quem manda no DOM e o usuario: o campo nao-controlado
            // guarda o que foi digitado. internalValue apenas espelha para o
            // botao de limpar e para o valor inicial (defaultValue).
            defaultValue={value === undefined ? internalValue : undefined}
            onChange={handleChange}
          />
          {hasRightContent && (
            <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
              {clearable && String(internalValue).length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Limpar campo"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              {showPasswordToggle && type === "password" && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              )}
              {status && <StatusIcon />}
              {rightIcon && !status && rightIcon}
            </div>
          )}
        </div>
        {statusMessage && (
          <p
            className={cn(
              "mt-1.5 text-xs",
              status === "error" && "text-destructive",
              status === "warning" && "text-warning",
              status === "success" && "text-success"
            )}
          >
            {statusMessage}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

// Search Input variant
const SearchInput = React.forwardRef<HTMLInputElement, Omit<InputProps, "leftIcon">>(
  ({ className, ...props }, ref) => (
    <Input
      ref={ref}
      leftIcon={<Search className="h-4 w-4" />}
      clearable
      placeholder="Buscar..."
      className={className}
      {...props}
    />
  )
);
SearchInput.displayName = "SearchInput";

export { Input, SearchInput, inputVariants };
