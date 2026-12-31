// ============================================================
// UI COMPONENTS BARREL EXPORT - SENTINELA v20
// Core shadcn/ui components only - import custom components directly
// ============================================================

// Core shadcn components
export { Button, buttonVariants, type ButtonProps } from "./button";
export { Badge, badgeVariants, type BadgeProps } from "./badge";
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from "./card";
export { Avatar, AvatarImage, AvatarFallback } from "./avatar";
export { Skeleton, SkeletonText, SkeletonCard, SkeletonAvatar } from "./skeleton";
export { Input, inputVariants, type InputProps } from "./input";
export { SearchInput } from "./SearchInput";
export { Label } from "./label";
export { Textarea } from "./textarea";
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from "./select";
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./dialog";
export { Checkbox } from "./checkbox";
export { Switch } from "./switch";
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./tabs";
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./table";
export { Progress, CircularProgress, StepsProgress, SegmentedProgress } from "./progress";
export { Slider } from "./slider";
export { Separator } from "./separator";
export { ScrollArea, ScrollBar } from "./scroll-area";
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./tooltip";
export { Popover, PopoverTrigger, PopoverContent } from "./popover";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./dropdown-menu";
export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./alert-dialog";
export { Alert, AlertTitle, AlertDescription } from "./alert";
export { Collapsible, CollapsibleTrigger, CollapsibleContent } from "./collapsible";
export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./sheet";
export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "./command";
export { Calendar } from "./calendar";
export {
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
  useFormField,
} from "./form";
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "./breadcrumb";
export { Toaster } from "./sonner";
export { Toggle, toggleVariants } from "./toggle";
export { LoadingSpinner } from "./LoadingSpinner";

// Custom components - explicit exports to avoid duplicates
export { ErrorFallback } from "./ErrorFallback";
export { ImageGallery } from "./ImageGallery";
export {
  Spinner,
  PulseDots,
  Shimmer,
  LoadingOverlay,
  PageLoading,
  InlineLoading,
  ButtonLoading,
} from "./LoadingStates";

// Re-export from files that don't conflict
export * from "./chart";
export * from "./pagination";
// Note: ./toast e ./toaster sairam na E058 — `@/hooks/use-toast` agora usa o sonner.
