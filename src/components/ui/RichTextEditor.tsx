import * as React from "react";
import { useState, useCallback, useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link,
  Image,
  Undo,
  Redo,
  Code,
  Quote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export interface RichTextEditorProps {
  id?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  minHeight?: number;
  maxHeight?: number;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
}

const ToolbarButton = ({ icon, onClick, active, disabled, title }: ToolbarButtonProps) => (
  <Button
    type="button"
    variant={active ? "secondary" : "ghost"}
    size="icon"
    className="h-8 w-8"
    onClick={onClick}
    disabled={disabled}
    title={title}
  >
    {icon}
  </Button>
);

export function RichTextEditor({
  id,
  value = "",
  onChange,
  placeholder = "Digite aqui...",
  className,
  disabled = false,
  minHeight = 150,
  maxHeight = 400,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const execCommand = useCallback(
    (command: string, value?: string) => {
      document.execCommand(command, false, value);
      editorRef.current?.focus();
      if (editorRef.current) onChange?.(editorRef.current.innerHTML);
    },
    [onChange]
  );

  const handleInput = useCallback(() => {
    if (editorRef.current) onChange?.(editorRef.current.innerHTML);
  }, [onChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "b":
            e.preventDefault();
            execCommand("bold");
            break;
          case "i":
            e.preventDefault();
            execCommand("italic");
            break;
          case "u":
            e.preventDefault();
            execCommand("underline");
            break;
          case "z":
            if (!e.shiftKey) {
              e.preventDefault();
              execCommand("undo");
            } else {
              e.preventDefault();
              execCommand("redo");
            }
            break;
        }
      }
    },
    [execCommand]
  );

  const insertLink = useCallback(() => {
    const url = prompt("Endereço do link:");
    if (url) execCommand("createLink", url);
  }, [execCommand]);

  const insertImage = useCallback(() => {
    const url = prompt("Endereço da imagem:");
    if (url) execCommand("insertImage", url);
  }, [execCommand]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border",
        isFocused && "ring-ring ring-2",
        disabled && "opacity-50",
        className
      )}
    >
      <div className="bg-muted/50 flex flex-wrap items-center gap-1 border-b p-2">
        <ToolbarButton
          icon={<Bold className="h-4 w-4" />}
          onClick={() => execCommand("bold")}
          title="Negrito (Ctrl+B)"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Italic className="h-4 w-4" />}
          onClick={() => execCommand("italic")}
          title="Itálico (Ctrl+I)"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Underline className="h-4 w-4" />}
          onClick={() => execCommand("underline")}
          title="Sublinhado (Ctrl+U)"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Strikethrough className="h-4 w-4" />}
          onClick={() => execCommand("strikeThrough")}
          title="Tachado"
          disabled={disabled}
        />
        <Separator orientation="vertical" className="mx-1 h-6" />
        <ToolbarButton
          icon={<List className="h-4 w-4" />}
          onClick={() => execCommand("insertUnorderedList")}
          title="Lista com marcadores"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<ListOrdered className="h-4 w-4" />}
          onClick={() => execCommand("insertOrderedList")}
          title="Lista numerada"
          disabled={disabled}
        />
        <Separator orientation="vertical" className="mx-1 h-6" />
        <ToolbarButton
          icon={<AlignLeft className="h-4 w-4" />}
          onClick={() => execCommand("justifyLeft")}
          title="Alinhar a esquerda"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<AlignCenter className="h-4 w-4" />}
          onClick={() => execCommand("justifyCenter")}
          title="Centralizar"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<AlignRight className="h-4 w-4" />}
          onClick={() => execCommand("justifyRight")}
          title="Alinhar a direita"
          disabled={disabled}
        />
        <Separator orientation="vertical" className="mx-1 h-6" />
        <ToolbarButton
          icon={<Link className="h-4 w-4" />}
          onClick={insertLink}
          title="Inserir link"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Image className="h-4 w-4" />}
          onClick={insertImage}
          title="Inserir imagem"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Code className="h-4 w-4" />}
          onClick={() => execCommand("formatBlock", "pre")}
          title="Bloco de código"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Quote className="h-4 w-4" />}
          onClick={() => execCommand("formatBlock", "blockquote")}
          title="Citação"
          disabled={disabled}
        />
        <div className="flex-1" />
        <ToolbarButton
          icon={<Undo className="h-4 w-4" />}
          onClick={() => execCommand("undo")}
          title="Desfazer (Ctrl+Z)"
          disabled={disabled}
        />
        <ToolbarButton
          icon={<Redo className="h-4 w-4" />}
          onClick={() => execCommand("redo")}
          title="Refazer (Ctrl+Shift+Z)"
          disabled={disabled}
        />
      </div>
      <div
        ref={editorRef}
        id={id}
        contentEditable={!disabled}
        role="textbox"
        tabIndex={disabled ? -1 : 0}
        aria-multiline="true"
        aria-label={placeholder}
        className={cn(
          "prose prose-sm dark:prose-invert max-w-none overflow-auto p-4 outline-none",
          "focus:outline-none"
        )}
        style={{ minHeight, maxHeight }}
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        dangerouslySetInnerHTML={{ __html: value }}
        data-placeholder={placeholder}
      />
      <style>{`[data-placeholder]:empty:before { content: attr(data-placeholder); color: hsl(var(--muted-foreground)); pointer-events: none; }`}</style>
    </div>
  );
}
export default RichTextEditor;
