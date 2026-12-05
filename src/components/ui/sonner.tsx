const useTheme = () => ({ theme: "system" as string });
import { Toaster as Sonner, toast as sonnerToast } from "sonner";

const announce = (message: unknown, priority: "polite" | "assertive") => {
  if (typeof document === "undefined" || typeof message !== "string") return;
  const node = document.createElement("div");
  node.setAttribute("role", "status");
  node.setAttribute("aria-live", priority);
  node.setAttribute("aria-atomic", "true");
  node.className = "sr-only";
  document.body.appendChild(node);
  setTimeout(() => {
    node.textContent = message;
  }, 100);
  setTimeout(() => {
    node.remove();
  }, 2000);
};

const withAnnouncement = <T extends (...args: never[]) => unknown>(
  fn: T,
  priority: "polite" | "assertive"
): T =>
  ((...args: never[]) => {
    announce(args[0], priority);
    return fn(...args);
  }) as T;

const toast = Object.assign(withAnnouncement(sonnerToast, "polite"), sonnerToast, {
  error: withAnnouncement(sonnerToast.error, "assertive"),
  success: withAnnouncement(sonnerToast.success, "polite"),
  warning: withAnnouncement(sonnerToast.warning, "assertive"),
  info: withAnnouncement(sonnerToast.info, "polite"),
  loading: withAnnouncement(sonnerToast.loading, "polite"),
});

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
