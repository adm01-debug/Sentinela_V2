import { memo, forwardRef } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchInputProps extends Omit<InputProps, "value" | "onChange" | "type"> {
  value: string;
  onChange: (value: string) => void;
}

const SearchInputComponent = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ value, onChange, placeholder = "Buscar...", className, onClear, ...props }, ref) => {
    const handleClear = () => {
      onChange("");
      onClear?.();
    };

    return (
      <div className={cn("relative", className)}>
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={props["aria-label"] ?? placeholder}
          className="pr-9 pl-9"
        />
        {value && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-1/2 right-1 -translate-y-1/2"
            onClick={handleClear}
            aria-label="Limpar busca"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }
);

SearchInputComponent.displayName = "SearchInput";

export const SearchInput = memo(SearchInputComponent);
