import { useState } from "react";
import {
  MapPin,
  Plus,
  Edit,
  Trash2,
  Users,
  Bell,
  LayoutDashboard,
  Upload,
  CheckCircle2,
  AlertCircle,
  Crosshair,
  History,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGeofencingPage } from "@/hooks/useGeofencingPage";
import { GeofenceDashboard } from "@/components/geofence/GeofenceDashboard";
import { GeofencePositionCheck } from "@/components/geofence/GeofencePositionCheck";
import { GeofenceEventsPanel } from "@/components/geofence/GeofenceEventsPanel";
import { GeofenceOccupancyMap } from "@/components/geofence/GeofenceOccupancyMap";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { PolygonUpload } from "@/components/geofence/PolygonUpload";
import { GeofenceMapEditor } from "@/components/geofence/GeofenceMapEditor";
import { PolygonPreview } from "@/components/geofence/PolygonPreview";

// Parse numeric input tolerando vazio / NaN — evita gravar NaN no state
const parseNumField = (raw: string, fallback = 0, isInt = false): number => {
  if (raw === "" || raw === "-" || raw === undefined) return fallback;
  const n = isInt ? parseInt(raw, 10) : parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function GeofencingPage() {
  const navigate = useNavigate();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const {
    selectedGeofence,
    setSelectedGeofence,
    isDialogOpen,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    editingGeofence,
    formData,
    setFormData,
    geofences,
    stats,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseDialog,
    handleSubmit,
    handleDelete,
    isDrawing,
    setIsDrawing,
    drawnPoints,
    handleMapClick,
    handleRemoveLastPoint,
    handleClearPoints,
    mapCenter,
    isError,
    refetch,
  } = useGeofencingPage();

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Geofencing"
        description="Configure cercas geográficas e áreas monitoradas"
        showBackButton={false}
        actions={
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate("/geofencing/alerts")}
              className="gap-2"
            >
              <Bell className="h-4 w-4" />
              Ver Alertas
            </Button>
            <Button size="sm" onClick={handleOpenCreate} className="gap-2">
              <Plus className="h-4 w-4" />
              Nova Geofence
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="list" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="list" className="gap-2">
            <MapPin className="h-4 w-4" />
            Geofences
          </TabsTrigger>
          <TabsTrigger value="dashboard" className="gap-2">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="check" className="gap-2">
            <Crosshair className="h-4 w-4" />
            Testar posição
          </TabsTrigger>
          <TabsTrigger value="map" className="gap-2">
            <MapPin className="h-4 w-4" />
            Mapa do time
          </TabsTrigger>
          <TabsTrigger value="events" className="gap-2">
            <History className="h-4 w-4" />
            Histórico
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-muted-foreground text-xs">Total</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-success text-2xl font-bold">{stats.active}</p>
                <p className="text-muted-foreground text-xs">Ativas</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-destructive text-2xl font-bold">{stats.restricted}</p>
                <p className="text-muted-foreground text-xs">Restritas</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-info text-2xl font-bold">{stats.required}</p>
                <p className="text-muted-foreground text-xs">Obrigatórias</p>
              </CardContent>
            </Card>
          </div>

          {/* Geofences Grid */}
          {isError && geofences.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <ErrorEmptyState
                  title="Não foi possível carregar as cercas"
                  errorMessage="As cercas geográficas não puderam ser lidas agora."
                  onRetry={() => void refetch()}
                />
              </CardContent>
            </Card>
          ) : geofences.length === 0 ? (
            <Card>
              <CardContent className="text-muted-foreground py-12 text-center">
                <MapPin className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>Nenhuma geofence configurada.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {geofences.map((geo) => (
                <Card
                  key={geo.id}
                  className={`cursor-pointer transition-shadow hover:shadow-md ${selectedGeofence?.id === geo.id ? "ring-primary ring-2" : ""}`}
                  onClick={() => setSelectedGeofence(geo)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: geo.color }}
                        />
                        {geo.name}
                      </CardTitle>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className=""
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(geo);
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className=""
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedGeofence(geo);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-2 text-sm">
                      {geo.description || "Sem descrição"}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={geo.is_active ? "default" : "secondary"}>
                        {geo.is_active ? "Ativa" : "Inativa"}
                      </Badge>
                      <Badge variant="outline">
                        <Users className="mr-1 h-3 w-3" />
                        {geo.employees_count || 0}
                      </Badge>
                      <Badge variant="outline">{geo.radius}m</Badge>
                    </div>
                    <p className="text-muted-foreground mt-2 text-xs">
                      📍 {geo.center_lat?.toFixed(4)}, {geo.center_lng?.toFixed(4)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="dashboard">
          <GeofenceDashboard />
        </TabsContent>

        <TabsContent value="check">
          <GeofencePositionCheck
            areas={geofences.map((geofence) => ({
              id: geofence.id,
              name: geofence.name,
              latitude: geofence.center_lat,
              longitude: geofence.center_lng,
            }))}
          />
        </TabsContent>

        <TabsContent value="map">
          <GeofenceOccupancyMap
            areas={geofences.map((geofence) => ({
              id: geofence.id,
              name: geofence.name,
              color: geofence.color,
              latitude: geofence.center_lat,
              longitude: geofence.center_lng,
              radiusMeters: geofence.radius,
              coordinates: (geofence.geometry?.coordinates?.[0] ?? null) as number[][] | null,
            }))}
          />
        </TabsContent>

        <TabsContent value="events">
          <GeofenceEventsPanel />
        </TabsContent>
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingGeofence ? "Editar Geofence" : "Nova Geofence"}</DialogTitle>
            <DialogDescription>
              Configure os detalhes da área monitorada. Para polígonos, você pode desenhar ou
              importar coordenadas.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Escritório Central"
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Área</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v: string) =>
                    setFormData((prev) => ({ ...prev, type: v as "circle" | "polygon" }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="circle">Circular (Raio)</SelectItem>
                    <SelectItem value="polygon">Polígono (Livre)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Descrição opcional"
              />
            </div>

            {formData.type === "circle" ? (
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Latitude</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    min={-90}
                    max={90}
                    value={formData.center_lat}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        center_lat: clamp(parseNumField(e.target.value, 0), -90, 90),
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Longitude</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    min={-180}
                    max={180}
                    value={formData.center_lng}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        center_lng: clamp(parseNumField(e.target.value, 0), -180, 180),
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Raio (m)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={formData.radius}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        radius: Math.max(1, parseNumField(e.target.value, 1, true)),
                      }))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Coordenadas do Polígono</Label>
                  <Button
                    variant="outline"
                    size="xs"
                    className="gap-1 text-xs"
                    onClick={() => setIsUploadOpen(true)}
                  >
                    <Upload className="h-3 w-3" />
                    Importar / Upload
                  </Button>
                </div>
                <div className="bg-muted max-h-32 overflow-auto rounded-md border p-3 font-mono text-xs">
                  {formData.coordinates && formData.coordinates.length > 0 ? (
                    <div className="space-y-2">
                      <div className="text-success flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        {formData.coordinates.length} pontos validados
                      </div>
                      <PolygonPreview coordinates={formData.coordinates} />
                    </div>
                  ) : (
                    <div className="text-muted-foreground flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Nenhuma coordenada definida.
                    </div>
                  )}
                </div>
              </div>
            )}

            {formData.type === "polygon" && (
              <GeofenceMapEditor
                points={drawnPoints}
                isDrawing={isDrawing}
                onMapClick={handleMapClick}
                onRemoveLast={handleRemoveLastPoint}
                onClear={handleClearPoints}
                onToggleDrawing={() => setIsDrawing((current) => !current)}
                center={mapCenter}
              />
            )}

            <PolygonUpload
              isOpen={isUploadOpen}
              onClose={() => setIsUploadOpen(false)}
              onUpload={(coords) => setFormData((prev) => ({ ...prev, coordinates: coords }))}
            />

            <div className="bg-muted/30 flex items-center justify-between rounded-md p-3">
              <div className="space-y-0.5">
                <Label>Status da Geofence</Label>
                <p className="text-muted-foreground text-xs">Áreas inativas não geram alertas</p>
              </div>
              <Switch
                checked={formData.is_active}
                onCheckedChange={(v) => setFormData((prev) => ({ ...prev, is_active: v }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={isCreating || isUpdating || !formData.name}>
              {isCreating || isUpdating ? "Salvando..." : editingGeofence ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Geofence?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A geofence &quot;{selectedGeofence?.name}&quot; será
              removida permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { GeofencingPage };
