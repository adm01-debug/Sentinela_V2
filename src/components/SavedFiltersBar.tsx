import { memo, useState, useEffect, useRef } from 'react';
import { 
  Star, 
  Plus, 
  MoreHorizontal, 
  Trash2, 
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSavedFilters, SavedFilter } from '@/hooks/useSavedFilters';
import { cn } from '@/lib/utils';

interface SavedFiltersBarProps {
  module: string;
  currentFilters: unknown;
  onApplyFilter: (filters: Record<string, unknown>) => void;
  className?: string;
}

function SavedFiltersBarBase({
  module,
  currentFilters,
  onApplyFilter,
  className,
}: SavedFiltersBarProps) {
  const {
    filters,
    defaultFilter,
    isLoading,
    saveFilter,
    deleteFilter,
    setDefault,
    applyFilter,
    isSaving,
  } = useSavedFilters({ entityType: module, onApply: onApplyFilter });

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newFilterName, setNewFilterName] = useState('');
  const [chosenFilter, setSelectedFilter] = useState<string | null>(null);
  const [filterToDelete, setFilterToDelete] = useState<SavedFilter | null>(null);
  // Sem escolha explicita, o padrao aparece marcado — sem passada extra de render.
  const selectedFilter = chosenFilter ?? defaultFilter?.id ?? null;

  // Aplica o filtro padrao uma vez, sem setState dentro do efeito: o filtro
  // padrao ja nasce marcado como selecionado.
  const appliedDefaultRef = useRef<string | null>(null);
  useEffect(() => {
    if (!defaultFilter || appliedDefaultRef.current === defaultFilter.id) return;
    appliedDefaultRef.current = defaultFilter.id;
    onApplyFilter(defaultFilter.filters as Record<string, unknown>);
  }, [defaultFilter, onApplyFilter]);

  const handleSaveFilter = () => {
    if (!newFilterName.trim()) return;
    
    saveFilter({
      name: newFilterName,
      filters: currentFilters,
    }, {
      onSuccess: () => {
        setShowSaveDialog(false);
        setNewFilterName('');
      },
    });
  };

  const handleApplyFilter = (filter: SavedFilter) => {
    setSelectedFilter(filter.id);
    applyFilter(filter);
  };

  const hasActiveFilters = Object.values(currentFilters as Record<string, unknown>).some(v => v !== '' && v !== null && v !== undefined);

  if (isLoading) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      {/* Saved filters */}
      {filters.map((filter) => (
        <div key={filter.id} className="flex items-center">
          <Button
            variant={selectedFilter === filter.id ? 'default' : 'outline'}
            size="sm"
            className="rounded-r-none"
            onClick={() => handleApplyFilter(filter)}
          >
            {filter.is_default && <Star className="h-3 w-3 mr-1 fill-current" />}
            {filter.name}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant={selectedFilter === filter.id ? 'default' : 'outline'} 
                size="sm" 
                className="rounded-l-none border-l-0 px-2"
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!filter.is_default && (
                <DropdownMenuItem onClick={() => setDefault(filter.id)}>
                  <Star className="h-4 w-4 mr-2" />
                  Definir como padrão
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive"
                onClick={() => setFilterToDelete(filter)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ))}

      {/* Save current filter button */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowSaveDialog(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Salvar filtro
        </Button>
      )}

      {/* Clear selection */}
      {selectedFilter && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSelectedFilter(null);
            onApplyFilter({});
          }}
        >
          Limpar
        </Button>
      )}

      {/* Save filter dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Salvar Filtro</DialogTitle>
            <DialogDescription>
              Salve a combinação atual de filtros para uso rápido.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="saved-filter-name" className="text-sm font-medium">
                Nome do filtro
              </label>
              <Input
                id="saved-filter-name"
                placeholder="Ex: Funcionários ativos do RH"
                value={newFilterName}
                onChange={(e) => setNewFilterName(e.target.value)}
              />
            </div>

            <div className="p-3 rounded-lg bg-muted">
              <h4 className="text-sm font-medium mb-2">Filtros incluídos:</h4>
              <div className="flex flex-wrap gap-1">
                {Object.entries(currentFilters as Record<string, unknown>)
                  .filter(([_, v]) => v !== '' && v !== null && v !== undefined)
                  .map(([key, value]) => (
                    <Badge key={key} variant="secondary" className="text-xs">
                      {key}: {String(value)}
                    </Badge>
                  ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSaveFilter}
              disabled={!newFilterName.trim() || isSaving}
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={filterToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setFilterToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir filtro {filterToDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              O filtro salvo sai da barra e deixa de aparecer para todo mundo que usa este modulo.
              Os outros filtros nao mudam.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (filterToDelete) deleteFilter(filterToDelete.id);
                setFilterToDelete(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export const SavedFiltersBar = memo(SavedFiltersBarBase);
