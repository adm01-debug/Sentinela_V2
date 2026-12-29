import { memo, forwardRef } from "react";
import { Search } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchInputProps
  extends Omit<InputProps, "value" | "onChange" | "type">,
    Pick<React.ComponentProps<typeof Input>, "id" | "autoFocus" | "inputSize"> {
  value: string;
  onChange: (value: string) => void;
}

const SearchInputComponent = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ value, onChange, placeholder = "Buscar...", className, onClear, ...props }, ref) => (
    <Input
      ref={ref}
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClear={() => onClear?.()}
      placeholder={placeholder}
      className={cn("placeholder:text-muted-foreground", className)}
      leftIcon={<Search className="h-4 w-4" />}
      clearable
      {...props}
    />
  )
);

SearchInputComponent.displayName = "SearchInput";

export const SearchInput = memo(SearchInputComponent);
